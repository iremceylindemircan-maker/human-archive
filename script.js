(() => {
  const canvas = document.getElementById('flow-canvas');
  const ctx = canvas.getContext('2d');
  let width, height, dpr, mouse = { x: -1000, y: -1000 }, scroll = 0;
  const strands = Array.from({ length: 8 }, (_, i) => ({ phase: i * .78, speed: .00022 + i * .000025, amp: 35 + i * 9, offset: i * 23 }));
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * dpr; canvas.height = height * dpr;
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    const centerY = height * (.48 + Math.sin(scroll * .001) * .05);
    strands.forEach((s, index) => {
      ctx.beginPath();
      for (let x = -30; x <= width + 30; x += 8) {
        const drift = Math.sin(x * .004 + time * s.speed + s.phase) * s.amp;
        const wave = Math.cos(x * .0018 - time * s.speed * 1.7 + s.phase) * 38;
        const dx = x - mouse.x, dy = centerY + drift + wave - mouse.y;
        const influence = Math.exp(-(dx * dx + dy * dy) / 45000);
        const y = centerY + drift + wave + Math.sin(x * .009 + time * .0003 + s.offset) * 9 - influence * dy * .18;
        if (x === -30) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = index % 3 === 0 ? `rgba(200,255,77,${.10 + index * .009})` : `rgba(145,175,170,${.045 + index * .006})`;
      ctx.lineWidth = index % 3 === 0 ? 1.1 : .7;
      ctx.stroke();
    });
    requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('pointerleave', () => { mouse.x = -1000; mouse.y = -1000; });
  window.addEventListener('scroll', () => { scroll = window.scrollY; }, { passive: true });
  resize(); requestAnimationFrame(draw);

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) { event.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
})();
