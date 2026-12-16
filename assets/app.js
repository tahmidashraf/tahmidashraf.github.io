(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* scroll reveal */
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 70 + 'ms';
      el.classList.add('in');
      io.unobserve(el);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* count-up stats */
  const cio = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, to = +el.dataset.count, t0 = performance.now(), d = 1400;
      const step = (t) => {
        const p = Math.min((t - t0) / d, 1);
        const v = to * (1 - Math.pow(1 - p, 3)); const dv = +(el.dataset.div || 1); el.textContent = dv > 1 ? (v / dv).toFixed(2) : Math.round(v);
        if (p < 1) requestAnimationFrame(step);
      };
      reduce ? (el.textContent = el.dataset.div ? (to / el.dataset.div).toFixed(2) : to) : requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));

  /* rotating research line (typed) */
  const words = ['secure federated learning', 'auditable blockchain systems', 'medical AI that travels', 'privacy tools for EEG', 'free ML tools you can run'];
  const rot = document.getElementById('rot');
  if (rot && !reduce) {
    let w = 0, i = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      i += del ? -1 : 1;
      rot.textContent = word.slice(0, i);
      let wait = del ? 28 : 55;
      if (!del && i === word.length) { del = true; wait = 1800; }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 2200);
  }

  /* publication filter */
  const btns = document.querySelectorAll('.filters button');
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    document.querySelectorAll('.pub').forEach((p) => {
      const show = f === 'all' || p.dataset.t === f;
      p.classList.toggle('hide', !show);
      if (show) p.classList.add('in');
    });
  }));

  /* card tilt */
  if (!reduce && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt').forEach((c) => {
      c.addEventListener('mousemove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
      });
      c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    });
    const glow = document.querySelector('.glow');
    addEventListener('mousemove', (e) => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
  }

  /* scroll progress, active nav, timeline fill */
  const bar = document.querySelector('.progress');
  const links = [...document.querySelectorAll('.nav nav a')];
  const secs = links.map((a) => document.querySelector(a.getAttribute('href')));
  const tl = document.querySelector('.timeline'), tlFill = document.querySelector('.tl-line span');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
    let cur = -1;
    secs.forEach((s, k) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = k; });
    links.forEach((a, k) => a.classList.toggle('act', k === cur));
    if (tl) {
      const r = tl.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * 0.7 - r.top) / r.height, 0), 1);
      tlFill.style.height = p * 100 + '%';
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* hero canvas: clients sending updates to a central aggregator */
  const cv = document.getElementById('net');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let W, H, dpr, nodes = [], packets = [], hub;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hub = { x: W * 0.72, y: H * 0.42 };
    const n = W < 700 ? 26 : 54;
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: 1.5 + Math.random() * 2, bad: Math.random() < 0.08,
    }));
  };
  resize();
  addEventListener('resize', resize);
  let t = 0;
  const draw = () => {
    t++;
    ctx.clearRect(0, 0, W, H);
    for (const a of nodes) {
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1;
      if (a.y < 0 || a.y > H) a.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          ctx.strokeStyle = `rgba(129,140,248,${(1 - d / 130) * 0.22})`;
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    if (!reduce && t % 14 === 0) {
      const a = nodes[(Math.random() * nodes.length) | 0];
      packets.push({ x: a.x, y: a.y, sx: a.x, sy: a.y, p: 0, bad: a.bad });
    }
    packets = packets.filter((k) => k.p < 1);
    for (const k of packets) {
      k.p += 0.012;
      const e = k.p * k.p * (3 - 2 * k.p);
      k.x = k.sx + (hub.x - k.sx) * e; k.y = k.sy + (hub.y - k.sy) * e;
      ctx.fillStyle = k.bad ? 'rgba(244,114,182,.9)' : 'rgba(45,212,191,.9)';
      ctx.beginPath(); ctx.arc(k.x, k.y, 2.4, 0, 7); ctx.fill();
    }
    for (const a of nodes) {
      ctx.fillStyle = a.bad ? 'rgba(244,114,182,.85)' : 'rgba(200,210,240,.7)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 7); ctx.fill();
    }
    const pr = 26 + Math.sin(t / 30) * 6;
    const g = ctx.createRadialGradient(hub.x, hub.y, 0, hub.x, hub.y, pr * 2.4);
    g.addColorStop(0, 'rgba(45,212,191,.45)'); g.addColorStop(1, 'rgba(45,212,191,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hub.x, hub.y, pr * 2.4, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(45,212,191,.8)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(hub.x, hub.y, 10, 0, 7); ctx.stroke();
    if (!reduce) requestAnimationFrame(draw);
  };
  draw();
})();
