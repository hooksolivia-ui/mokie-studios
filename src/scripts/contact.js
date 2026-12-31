// The contact page. Two people stand under one light: as the form is filled in, the visitor walks over, and when it is sent they have met.
import { crowdAbove } from './crowd.js';
import { mount } from './mount.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WAIT = 20000; // give up on a send after this long, so nobody is left waiting

export const contact = () => mount('[data-contact]', (el, { listen, calm }) => {
  const form = el.querySelector('.ct-form'), button = el.querySelector('.ct-send'), status = el.querySelector('.ct-status'), done = el.querySelector('.ct-done');
  const canvas = el.querySelector('canvas'), stage = canvas.parentElement;
  const fields = [...form.querySelectorAll('input:not(.ct-trap), textarea, select')], needed = fields.filter((f) => f.required), extra = fields.filter((f) => !f.required);
  form.noValidate = true;

  // ---------- The two of them ----------
  let near = 0, sent = false, sending = false, id = 0, open = calm ? 1 : 0, last = 0, spot = null;
  const scene = { place(i) {
    if (i === 0) return { x: 26, y: -14, a: 2.75 };
    if (i === 1) return { x: -128 + 110 * near, y: 42 - 38 * near, a: -0.38 };
    return { x: 1150, y: 900, a: 0, gone: true };
  }, set() {} };
  const measure = () => {
    const w = stage.clientWidth, h = stage.clientHeight, small = innerWidth < 810;
    spot = sent && !small ? { x: w * 0.68, y: h * 0.52, rx: Math.min(w * 0.4, h * 0.78), ry: h * 0.44, k: Math.min(w / 620, h / 400), dim: 0 }
      : { x: w * 0.5, y: h * 0.52, rx: Math.min(w * 0.52, h * 0.95), ry: h * 0.5, k: Math.min(w / 460, h / (sent ? 250 : 205)), dim: 0 };
  };
  measure();
  const crowd = crowdAbove(canvas, { listen, calm, scenes: [scene], plan: () => ({ spots: [spot], moving: false }) });
  const light = (now) => { // the light opens, the way it does everywhere else on the site
    open = Math.min(1, open + Math.min((now - (last || now)) / 1000, 0.05) / 1.1); last = now;
    const e = open * open * (3 - 2 * open);
    canvas.style.maskImage = canvas.style.webkitMaskImage = open < 1 ? `radial-gradient(ellipse ${(spot.rx * 1.3 * e).toFixed(1)}px ${(spot.ry * 1.3 * e).toFixed(1)}px at ${spot.x}px ${spot.y}px, #000 45%, transparent 100%)` : '';
    id = open < 1 ? requestAnimationFrame(light) : 0;
  };
  const shine = () => { cancelAnimationFrame(id); if (calm) return; open = 0; last = 0; canvas.style.maskImage = 'linear-gradient(transparent, transparent)'; id = requestAnimationFrame(light); };
  shine();
  listen(window, 'resize', () => { measure(); crowd.go(0); });

  // ---------- The form ----------
  const fine = (f) => f.value.trim() !== '' && (f.type !== 'email' || EMAIL.test(f.value.trim()));
  const note = (f, text) => { document.getElementById(f.id + '-note').textContent = text; f.toggleAttribute('aria-invalid', false); if (text) f.setAttribute('aria-invalid', 'true'); };
  const check = (f) => { const text = fine(f) ? '' : f.value.trim() && f.dataset.wrong ? f.dataset.wrong : f.dataset.missing; note(f, text); return !text; };
  const follow = () => {
    fields.forEach((f) => f.tagName === 'SELECT' && f.classList.toggle('chosen', f.value !== ''));
    const full = needed.filter(fine).length, more = extra.filter((f) => f.value.trim()).length;
    button.classList.toggle('ready', full === needed.length);
    const to = sent ? 1 : (full / needed.length) * 0.62 + (more / extra.length) * 0.2;
    if (to !== near) { near = to; crowd.go(0); }
  };
  listen(form, 'input', (e) => { const f = e.target; if (f.getAttribute('aria-invalid') && fine(f)) note(f, ''); follow(); });
  listen(form, 'focusout', (e) => { const f = e.target; if (needed.includes(f) && f.value.trim()) check(f); }); // never scold an empty field someone is only passing through
  follow();

  const say = (text, link) => {
    status.textContent = text;
    if (link) { const a = document.createElement('a'); a.href = 'mailto:' + form.dataset.email; a.textContent = form.dataset.email; status.append(' ', a); }
  };
  const busy = (on) => { sending = on; button.setAttribute('aria-disabled', on); button.textContent = on ? 'Sending…' : 'Send inquiry'; };
  const thank = (name) => {
    sent = true;
    done.querySelector('.ct-name').textContent = name + '.';
    form.reset(); el.classList.add('sent'); done.hidden = false;
    window.dispatchEvent(new CustomEvent('mokie:top'));
    measure(); follow(); shine();
    done.focus({ preventScroll: true });
  };

  listen(form, 'submit', async (e) => {
    e.preventDefault();
    if (sending || sent) return; // one inquiry, however many times the button is pressed
    const wrong = needed.filter((f) => !check(f));
    if (wrong.length) { say(''); wrong[0].focus(); return; }
    const name = form.querySelector('#ct-first').value.trim(), last = form.querySelector('#ct-last').value.trim(), subject = `New inquiry from ${name} ${last}`;
    const data = new FormData(form);
    [...data].forEach(([k, v]) => { if (!String(v).trim()) data.delete(k); });
    if (!form.dataset.endpoint) { // no form service yet: hand it to their email app, and do not claim it was sent
      const body = [...data].map(([k, v]) => `${k === 'email' ? 'Email address' : k}: ${v}`).join('\n');
      say('Your inquiry is ready in your email app. Press send there and it’s on its way. Nothing opened? Write to', true);
      location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }
    data.set('subject', subject);
    if (form.dataset.key) data.set('access_key', form.dataset.key);
    busy(true); say('');
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), WAIT);
    try {
      const r = await fetch(form.dataset.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: stop.signal });
      const answer = await r.json().catch(() => ({}));
      if (!r.ok || answer.success === false) throw new Error(r.status);
      busy(false); thank(name);
    } catch {
      busy(false); say('That didn’t go through, but everything you wrote is still here. Please try again, or write to', true);
    } finally { clearTimeout(timer); }
  });

  return () => { cancelAnimationFrame(id); crowd.stop(); };
});
