const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/CRQ665PG28';

(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Дверцы шкафа
  const cab = $('cab'), img = $('cabImg'), toggle = $('cabToggle');
  const setShut = shut => {
    cab.classList.toggle('shut', shut);
    toggle.textContent = shut ? 'Открыть дверцы' : 'Закрыть дверцы';
    toggle.setAttribute('aria-pressed', String(shut));
  };
  let timer;
  if (!calm) { setShut(true); timer = setTimeout(() => setShut(false), 700); }
  toggle.addEventListener('click', () => { clearTimeout(timer); setShut(!cab.classList.contains('shut')); });
  const picks = document.querySelectorAll('.picks button');
  picks.forEach(b => b.addEventListener('click', () => {
    clearTimeout(timer);
    picks.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const swap = () => { img.src = b.dataset.src; img.alt = b.dataset.alt; };
    if (calm) { swap(); setShut(false); return; }
    setShut(true);
    timer = setTimeout(() => { swap(); timer = setTimeout(() => setShut(false), 200); }, 1150);
  }));

  // Рулетка
  const len = $('len'), kinds = document.querySelectorAll('input[name=kind]');
  const fmt = n => n.toLocaleString('ru-RU');
  const calc = () => {
    const k = document.querySelector('input[name=kind]:checked');
    const m = Number(len.value);
    $('sum').textContent = 'от ' + fmt(Math.round(m * k.value)) + ' ₽';
    $('how').textContent = k.dataset.name + ', ' + fmt(m) + ' пог. м по ' + fmt(Number(k.value)) + ' ₽';
    $('fill').style.transform = 'scaleX(' + (m - 1) / 7 + ')';
  };
  len.addEventListener('input', calc);
  kinds.forEach(k => k.addEventListener('change', calc));
  calc();

  // Скролл: портрет плывёт, полоса пути заполняется
  const photo = document.querySelector('.who-photo img');
  const steps = document.querySelectorAll('.path li');
  const path = document.querySelector('.path ol');
  if (!calm) {
    let wait = false;
    const onScroll = () => {
      wait = false;
      const h = innerHeight;
      const r = photo.parentElement.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (h - r.top) / (h + r.height)));
      photo.style.transform = 'scale(1.1) translateY(' + ((t - .5) * 7).toFixed(2) + '%)';
      const p = path.getBoundingClientRect();
      const done = Math.min(1, Math.max(0, (h * .9 - p.top) / (p.height + h * .25))) * steps.length;
      steps.forEach((li, i) => li.style.setProperty('--p', Math.min(1, Math.max(0, done - i)).toFixed(3)));
    };
    addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }

  // Заявка на звонок
  const form = $('callback');
  const { phone, consent } = form.elements;
  const msg = form.querySelector('.msg');
  const btn = form.querySelector('button');
  let topic = 'Заказ обратного звонка (сайт)';
  $('toForm').addEventListener('click', () => {
    topic = 'Обратный звонок, расчёт: ' + $('how').textContent + ', ' + $('sum').textContent;
  });

  phone.addEventListener('input', () => {
    let v = phone.value.replace(/\D/g, '');
    if (!v) { phone.value = ''; return; }
    if (v.startsWith('8')) v = '7' + v.slice(1);
    if (!v.startsWith('7')) v = '7' + v;
    v = v.slice(0, 11);
    let out = '+7';
    if (v.length > 1) out += ' (' + v.slice(1, 4);
    if (v.length > 4) out += ') ' + v.slice(4, 7);
    if (v.length > 7) out += '-' + v.slice(7, 9);
    if (v.length > 9) out += '-' + v.slice(9, 11);
    phone.value = out;
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    if (!name) { msg.textContent = 'Напишите, как к вам обращаться.'; form.elements.name.focus(); return; }
    if (phone.value.replace(/\D/g, '').length !== 11) { msg.textContent = 'Проверьте номер телефона.'; phone.focus(); return; }
    if (!consent.checked) { msg.textContent = 'Отметьте согласие на обработку данных.'; return; }
    btn.disabled = true;
    msg.textContent = 'Отправляем...';
    try {
      const r = await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone: phone.value, topic, _gotcha: form.elements._gotcha.value })
      });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      msg.textContent = 'Заявка отправлена. Перезвоним вам.';
    } catch (err) {
      msg.textContent = 'Заявка не отправилась. Позвоните, пожалуйста: +7 (918) 436-70-40.';
    }
    btn.disabled = false;
  });

  // Cookie
  const bar = $('cookie');
  let seen = false;
  try { seen = localStorage.getItem('cookie-ok') === '1'; } catch (e) {}
  bar.hidden = seen;
  bar.querySelector('button').addEventListener('click', () => {
    bar.hidden = true;
    try { localStorage.setItem('cookie-ok', '1'); } catch (e) {}
  });
})();
