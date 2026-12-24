{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // 상단 메뉴
  const top = $('.top');
  const onTop = () => top && top.classList.toggle('on', scrollY > 30);
  addEventListener('scroll', onTop, { passive: true }); onTop();
  const burger = $('.burger');
  if (burger) burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('.sheet a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); document.body.style.overflow = ''; }));

  // 카카오톡 ID 복사
  const toast = $('.toast');
  const say = t => { if (!toast) return; toast.textContent = t; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('on'), 1800); };
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); say('카카오톡 ID ' + b.dataset.copy + ' 복사됨'); }
    catch (e) { say('카카오톡 ID: ' + b.dataset.copy); }
  }));

  // 등장
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));

  // 미러볼 빛 조각 (히어로)
  const cv = $('#ball');
  if (cv && !calm) {
    const cx = cv.getContext('2d');
    let W, H, dots = [];
    const size = () => {
      const r = devicePixelRatio > 1 ? 1.5 : 1;
      W = cv.width = cv.offsetWidth * r; H = cv.height = cv.offsetHeight * r;
      dots = Array.from({ length: 46 }, () => ({ a: Math.random() * 6.28, r: .25 + Math.random() * .9, s: .0006 + Math.random() * .0012, z: 1 + Math.random() * 3.2, o: .25 + Math.random() * .6 }));
    };
    const ro = new ResizeObserver(size); ro.observe(cv);
    let vis = true;
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(cv);
    const draw = t => {
      if (vis) {
        cx.clearRect(0, 0, W, H);
        const ox = W * .72, oy = -H * .1;
        for (const d of dots) {
          d.a += d.s;
          const x = ox + Math.cos(d.a) * W * d.r * .9, y = oy + Math.abs(Math.sin(d.a)) * H * d.r * 1.15;
          const tw = .55 + .45 * Math.sin(t * .002 + d.a * 9);
          const g = cx.createRadialGradient(x, y, 0, x, y, d.z * 6);
          g.addColorStop(0, `rgba(255,236,196,${d.o * tw})`); g.addColorStop(1, 'rgba(255,236,196,0)');
          cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, d.z * 6, 0, 6.28); cx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  // 스크롤 자막: 줄마다 가사처럼 차오름
  const story = $('.story');
  if (story) {
    const lines = $$('.lyr .l', story), fills = lines.map(l => $('.f', l));
    const pics = $$('.ph img', story), bar = $('.bar', story);
    const run = () => {
      const r = story.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      const n = lines.length;
      fills.forEach((f, i) => {
        const lp = clamp(p * n * 1.08 - i);
        f.style.width = (lp * 100) + '%';
        f.style.setProperty('--edge', lp > 0 && lp < 1 ? 1 : 0);
      });
      const cur = Math.min(pics.length - 1, Math.floor(p * pics.length));
      pics.forEach((im, i) => im.classList.toggle('on', i === cur));
      if (bar) bar.style.setProperty('--pr', (p * 100) + '%');
    };
    if (calm) fills.forEach(f => f.style.width = '100%');
    else { addEventListener('scroll', run, { passive: true }); run(); }
  }

  // 리모컨: 번호를 누르는 듯 입력
  const lcd = $('.lcd .num');
  if (lcd) {
    const full = lcd.dataset.num, keys = $$('.keys [data-k]');
    let done = false;
    const typeIt = () => {
      if (done) return; done = true;
      if (calm) { lcd.textContent = full; return; }
      let i = 0;
      const step = () => {
        i++;
        const ch = full[i - 1];
        const k = keys.find(b => b.dataset.k === ch);
        if (k) { k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 160); }
        lcd.innerHTML = full.slice(0, i) + (i < full.length ? '<i>_</i>' : '');
        if (i < full.length) setTimeout(step, ch === '-' ? 120 : 140);
      };
      lcd.innerHTML = '<i>_</i>'; setTimeout(step, 300);
    };
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { typeIt(); o.disconnect(); } }, { threshold: .5 }).observe(lcd);
    keys.forEach(b => b.addEventListener('click', () => { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 160); }));
  }

  // 이용 흐름: 노래 진행 막대
  const flow = $('.flow');
  if (flow) {
    const steps = $$('.step', flow);
    const run = () => {
      const r = flow.getBoundingClientRect();
      const p = clamp((innerHeight * .78 - r.top) / (r.height + innerHeight * .3));
      flow.style.setProperty('--fp', (p * 100) + '%');
      steps.forEach((s, i) => s.classList.toggle('lit', p >= i / steps.length + .02));
    };
    addEventListener('scroll', run, { passive: true }); run();
  }

  // 공간별 조명색
  const spaces = $$('[data-amb]');
  if (spaces.length) {
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { document.body.classList.remove('am-pub', 'am-hyp', 'am-shi'); document.body.classList.add('am-' + e.target.dataset.amb); }
    }), { rootMargin: '-45% 0px -45% 0px' });
    spaces.forEach(s => so.observe(s));
  }

  // 문이 닫히는 장면
  const door = $('.door');
  if (door && !calm) {
    const st = $('.stick', door);
    const run = () => {
      const r = door.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      const dp = clamp(p / .62);
      st.style.setProperty('--dp', dp.toFixed(3));
      st.style.setProperty('--mo', clamp((p - .55) / .25).toFixed(3));
      st.style.setProperty('--lo', (dp > .97 ? .55 : 0));
    };
    addEventListener('scroll', run, { passive: true }); run();
  }

  // 엘리베이터 층 표시
  const ind = $('.ind');
  if (ind) {
    const fl = $('.floor b', ind);
    new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return; o.disconnect();
      if (calm) { fl.textContent = '5'; ind.classList.add('arrived'); return; }
      let f = 1; fl.textContent = '1';
      const t = setInterval(() => { f++; fl.textContent = f; if (f >= 5) { clearInterval(t); ind.classList.add('arrived'); $('.cap', ind).textContent = '5층 · 문이 열립니다'; } }, 650);
    }, { threshold: .6 }).observe(ind);
  }
}
