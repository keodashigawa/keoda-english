'use strict';
{
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement;
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- материалы ---------- */
const FRIENDS = [
  { id: 'decada', name: 'Decada B1', m: '#ff5f7e', l: '#ff9aac', d: '#a81f3e', lead: 'Тренажёр по темам учебника B1. Рассчитан на 10 дней.', list: ['36 правил с примерами', 'Задания с проверкой, подсказками и ответами', 'Мидтерм и финальный экзамен'] },
  { id: 'random', name: 'Random Word', m: '#ffc933', l: '#ffe48a', d: '#ad7205', lead: '1164 слова от A1 до C1 с переводом.', list: ['Истории: переписка с разными концовками', 'Короткие тексты и картинки к словам', 'Игры: тест, Match, 60 секунд'] },
  { id: 'shadow', name: 'Shadowing', m: '#ff8a4c', l: '#ffb78f', d: '#a84512', lead: 'YouTube-канал с короткими отрывками из речи актёров, ведущих и музыкантов.', list: ['Послушай отрывок целиком', 'Включи снова и говори сразу за голосом', 'Запиши себя и сравни'] },
  { id: 'final', name: 'Key Links A2 Final', m: '#35c79b', l: '#8debcd', d: '#0d7152', lead: 'Подготовка к финалу A2: все 12 юнитов.', list: ['Карта времён и правила', 'Эссе со словами из учебника', 'Финальный вариант с разбором'], lock: 'Личная страница: откроется только в аккаунте Claude, где она создана.' },
  { id: 'links', name: 'Key Links B1', m: '#5f86ff', l: '#a5bcff', d: '#2743ab', lead: 'Сайт издательства к учебнику B1.', list: ['Student’s Book и Workbook', 'Vocabulary List', 'Видео и игры'] }];
FRIENDS.forEach(f => { f.a = $(`.friends [data-id=${f.id}]`); f.url = f.a.href; });

/* ---------- кубики ---------- */
const K = '#2a1a20'; let uid = 0;
const SQ = 'M34 2C70-3 130-3 166 2c21 2 30 11 32 32 4 40 4 90 0 130-2 21-11 30-32 32-40 4-92 4-132 0-21-2-30-11-32-32-4-40-4-90 0-130C4 13 13 4 34 2Z';
const eye = (x, y, ry = 28) => `<g class="lid" style="--b:${4 + (uid * 1.7) % 3}s"><ellipse cx="${x}" cy="${y}" rx="25" ry="${ry}" fill="#fff" stroke="${K}" stroke-width="3"/><g class="pup"><circle cx="${x}" cy="${y + 2}" r="16" fill="${K}"/><circle cx="${x - 5}" cy="${y - 4}" r="5.500" fill="#fff"/><circle cx="${x + 6}" cy="${y + 8}" r="2.600" fill="#fff"/></g></g>`;
const ln = (d, w = 7) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const txt = (x, y, s, size, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Poppins,Montserrat,sans-serif" font-size="${size}" font-weight="600" ${extra}>${s}</text>`;
const mouth = (d, id, tongue) => `<clipPath id="m${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#6d1129"/><g clip-path="url(#m${id})">${tongue}</g><path d="${d}" fill="none" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
const FACE = {
  decada: n => eye(64, 90) + ln('M114 94q22-20 44 0') + ln('M44 48q18-12 38-4') + ln('M118 64q18-9 36 1') + mouth('M60 128c24 11 58 9 82-7 0 30-18 47-43 47s-38-16-39-40Z', n, '<path d="M50 118h100v20q-50 12-100 4Z" fill="#fff"/><ellipse cx="100" cy="170" rx="26" ry="15" fill="#ff7d92"/>')
    + `<g transform="rotate(-7 100-40)"><rect x="62" y="-74" width="76" height="72" rx="10" fill="#d9d5cc"/><g class="leafpage"><rect x="62" y="-78" width="76" height="72" rx="10" fill="#fff"/>${txt(100, -17, '1', 40, `class="num" fill="${K}"`)}</g><path d="M62-56v-12q0-10 10-10h56q10 0 10 10v12Z" fill="#a81f3e"/><path d="M82-84v14M118-84v14" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`,
  random: () => eye(62, 92, 31) + eye(138, 92, 31) + ln('M40 46q18-15 40-7') + ln('M120 39q22-8 40 7') + `<ellipse cx="100" cy="150" rx="14" ry="17" fill="#6d1129" stroke="${K}" stroke-width="4"/><ellipse cx="100" cy="158" rx="8" ry="6" fill="#ff7d92"/>`
    + `<g class="note"><rect x="0" y="-82" width="200" height="50" rx="25" fill="#fff"/><circle cx="150" cy="-22" r="8" fill="#fff"/><circle cx="142" cy="-7" r="4.500" fill="#fff"/>${txt(100, -47, 'whisper', 29, `class="rw" fill="${K}"`)}</g>`,
  shadow: () => `<path d="M-2 96C-8 22 38-16 100-16S208 22 202 96" fill="none" stroke="#2f2a33" stroke-width="13"/>` + eye(64, 84) + eye(136, 84) + ln('M46 42q18-10 34-3') + ln('M120 39q18-6 34 3')
    + `<g class="talk"><ellipse cx="100" cy="146" rx="27" ry="24" fill="#6d1129" stroke="${K}" stroke-width="4"/><path d="M79 133q21-9 42 0l-3 5q-18-5-36 0Z" fill="#fff"/><ellipse cx="100" cy="161" rx="15" ry="7.500" fill="#ff7d92"/></g>`
    + `<rect x="-22" y="72" width="30" height="66" rx="14" fill="#4a4350"/><rect x="192" y="72" width="30" height="66" rx="14" fill="#4a4350"/><path d="M-12 86v22M212 86v22" stroke="#8d8496" stroke-width="5" stroke-linecap="round"/>`
    + `<g class="say1"><path d="M12-116h176q20 0 20 20v42q0 20-20 20h-72l-16 16-16-16H12q-20 0-20-20v-42q0-20 20-20Z" fill="#fff"/>${txt(100, -82, 'shadowing', 32, `fill="${K}"`)}</g><g class="say2" style="--o:.5">${txt(100, -50, 'shadowing', 32, 'fill="#a84512" style="font-weight:300"')}</g>`,
  final: () => eye(64, 96) + eye(136, 96) + `<path d="M36 82q28-24 56 4v-24H36ZM164 82q-28-24-56 4v-24h56Z" fill="#35c79b"/>` + ln('M38 74q24-12 52 8', 8) + ln('M162 74q-24-12-52 8', 8) + `<path d="M112 143c-2 24 26 26 28-3Z" fill="#ff7d92" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>` + ln('M62 141q40 14 84-5', 6)
    + `<path d="M42-22v34c30 15 86 15 116 0v-34Z" fill="#1d1a22"/><path d="m100-68 104 36L100 4-4-32Z" fill="#39333f"/><path d="m100-68 104 36-8 3L100-61 4-29l-8-3Z" fill="#5d5566"/><path d="M100-32 178-20" stroke="#ffc933" stroke-width="4" stroke-linecap="round"/><g class="tassel"><path d="M178-20v34" stroke="#ffc933" stroke-width="4"/><path d="M171 10h14l3 24h-20Z" fill="#ffc933"/></g><circle cx="100" cy="-32" r="5" fill="#ffc933"/>`,
  links: n => { const g = 'M14 72q86-10 172 0c4 34-10 54-40 54-24 0-34-14-39-34h-14c-5 20-15 34-39 34-30 0-44-20-40-54Z'; return ln('M36 52q20-12 42-3') + ln('M122 49q22-7 42 3') + `<clipPath id="g${n}"><path d="${g}"/></clipPath><path d="${g}" fill="#17151c"/><g clip-path="url(#g${n})"><path class="glint" d="M0 60h26l-30 74h-26Z" fill="#fff" opacity=".55"/><path d="M24 78h46l-8 12H22Z" fill="#fff" opacity=".18"/></g>`
    + `<path d="M62 150c32 8 60 0 82-18 4 28-14 44-40 44-24 0-38-10-42-26Z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M86 154v18M108 151v24M128 144v24" stroke="${K}" stroke-width="2.500" opacity=".35"/>`
    + `<path d="M24-6V-26q0-14 14-14h138v12H40q-6 0-6 6t6 6h136v12H36Q24-4 24-6Z" fill="#ffc933"/><path d="M40-28h132v12H40q-6 0-6-6t6-6Z" fill="#fff"/><path d="M52-24h120M52-20h120" stroke="#c9c3b4" stroke-width="1.500"/>`; },
  s0: () => ln('M42 98q22 16 44 0') + ln('M114 98q22 16 44 0') + `<ellipse cx="102" cy="142" rx="15" ry="12" fill="#6d1129" stroke="${K}" stroke-width="4"/><path d="M114 146c10 10 12 26 4 26s-9-12-4-26Z" fill="#cfeaff"/><g class="note">${txt(150, -14, 'z', 30, 'fill="currentColor"')}${txt(176, -38, 'z', 42, 'fill="currentColor"')}</g>`,
  s1: () => eye(64, 92, 24) + eye(136, 92, 24) + `<path d="M36 88v-26h56v26ZM108 88v-26h56v26Z" fill="#9b6cf0"/>` + ln('M39 88h50') + ln('M111 88h50') + ln('M84 144h34'),
  s2: () => eye(64, 90) + eye(136, 90) + ln('M46 48q18-10 34-3') + ln('M120 45q18-6 34 3') + ln('M72 140q28 24 56 0'),
  s3: n => ln('M40 94q24-26 46 0') + ln('M114 94q24-26 46 0') + mouth('M44 122q56 12 112 0c0 36-22 56-56 56s-56-20-56-56Z', n, '<path d="M40 116h120v22q-60 10-120 0Z" fill="#fff"/><ellipse cx="100" cy="178" rx="32" ry="18" fill="#ff7d92"/>') + '<path d="M28 100c-16 12-20 28-10 32s16-14 10-32ZM172 100c16 12 20 28 10 32s-16-14-10-32Z" fill="#cfeaff"/>',
  logo: () => ln('M44 92q20-22 40 0', 11) + `<circle cx="136" cy="90" r="17" fill="${K}"/><circle cx="130" cy="83" r="6" fill="#fff"/>` + ln('M62 130q40 38 78-4', 11)
};
function cube(id, c, box = '-32 -84 264 306') {
  const n = ++uid;
  return `<svg viewBox="${box}" aria-hidden="true"><defs><linearGradient id="b${n}" x2=".25" y2="1"><stop stop-color="${c.l}"/><stop offset=".6" stop-color="${c.m}"/></linearGradient><clipPath id="c${n}"><path d="${SQ}" transform="translate(8 6) scale(.92 .905)"/></clipPath></defs>
<ellipse cx="100" cy="214" rx="88" ry="8" fill="#000" opacity=".3"/><g class="jump"><path d="M42 188h42v18q0 9-10 9H46q-13 0-13-10 0-6 9-8ZM158 188h-42v18q0 9 10 9h28q13 0 13-10 0-6-9-8Z" fill="${c.d}"/>
<path d="${SQ}" fill="${c.d}"/><path d="${SQ}" transform="translate(8 6) scale(.92 .905)" fill="url(#b${n})"/>
<g clip-path="url(#c${n})"><path d="M0 164c34-15 62 8 102 1s72-20 104-5v44H0Z" fill="${c.d}" opacity=".3"/><g fill="${c.l}" opacity=".75"><circle cx="28" cy="172" r="7"/><circle cx="43" cy="180" r="4"/><circle cx="171" cy="170" r="8"/><circle cx="155" cy="181" r="4"/></g></g>
<path d="M36 21q30-8 62-6" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="117" cy="16" r="5" fill="#fff" opacity=".85"/>
<g fill="${c.d}" opacity=".32"><ellipse cx="34" cy="126" rx="15" ry="9"/><ellipse cx="166" cy="126" rx="15" ry="9"/></g>${FACE[id](n)}</g></svg>`;
}
FRIENDS.forEach(f => f.a.insertAdjacentHTML('afterbegin', cube(f.id, f)));
const VIOLET = { m: '#9b6cf0', l: '#c9adff', d: '#5a30a8' };
$('#logo').innerHTML = cube('logo', FRIENDS[2], '-4 -6 208 224');

/* дни листаются, слова меняются */
const WORDS = ['whisper', 'journey', 'curious', 'sunrise', 'gentle', 'puzzle', 'brave', 'harvest', 'wonder'];
if (!still) {
  let day = 1, w = 0;
  setInterval(() => { if (document.hidden) return; $$('.leafpage').forEach(p => { p.classList.add('go'); setTimeout(() => { p.classList.remove('go'); $('.num', p).textContent = day; }, 480); }); day = day % 10 + 1; }, 2400);
  setInterval(() => { if (document.hidden) return; w = (w + 1) % WORDS.length; $$('.rw').forEach(t => { t.textContent = WORDS[w]; }); }, 1900);
}

/* ---------- сад ---------- */
const wave = (y, a, f, ph, end = 900) => { let d = ''; for (let x = -20; x <= 1620; x += 20) d += `${d ? 'L' : 'M'}${x} ${(y + a * Math.sin(x / f + ph) + a * .45 * Math.sin(x / f * 2.3 + ph * 2)).toFixed(1)}`; return end ? d + `V${end}H-20Z` : d; };
const lines = (y, a, f, ph, n, gap) => Array.from({ length: n }, (_, k) => `<path d="${wave(y + 5 + k * gap, a * (1 - k / n * .7), f, ph + k * .035, 0)}" fill="none" stroke="var(--line)" stroke-width="1.300" opacity="${(.42 * (1 - k / n)).toFixed(2)}"/>`).join('');
const cloud = (x, y, s) => `<path data-w="cloud" transform="translate(${x} ${y}) scale(${s})" d="M0 40c-34 0-32-34-4-32 4-24 40-28 50-8 14-26 62-24 68 6 26-10 48 6 40 22 26-2 26 12 8 12Z" fill="var(--cloud)"/>`;
const bushes = () => { const r = rng(8); let d = 'M-20 600', x = -20; while (x < 1620) { const w = 16 + r() * 26; d += `L${x} ${(548 - Math.sin(x / 210) * 9).toFixed(0)}q${w / 2} ${-14 - r() * 26} ${w} 0`; x += w; } return d + 'V600Z'; };
const ridgeY = x => 640 - 24 * Math.sin(x / 250 + 1) - 11 * Math.sin(x / 250 * 2.3 + 2);
const bench = x => `<g data-w="bench" transform="translate(${x} ${ridgeY(x) + 6})" fill="var(--ground)"><path d="M-52-24H52v7H-52ZM-50-58H50v7H-50ZM-50-46H50v7H-50ZM-44-60h7V2h-7ZM37-60h7V2h-7ZM-54-36h17v5h-17ZM37-36h17v5H37Z"/></g><g data-w="books" transform="translate(${x + 14} ${ridgeY(x) - 18})"><path d="M-14-8h30v8h-30Z" fill="#ff5f7e"/><path d="M-10-15h26v7h-26Z" fill="#ffc933"/><path d="M-13-22h24v7h-24Z" fill="#35c79b"/></g>`;
const lamp = x => `<g data-w="street lamp" transform="translate(${x} ${ridgeY(x) + 6})" fill="var(--ground)"><path d="M-3-128h6V0h-6ZM-9-6H9v8H-9ZM-14-132h28l-5-8h-18ZM-4-168h8v8h-8Z"/><path d="M-15-160h30l-6 22H-9Z" fill="#ffd76a"/><path d="M-19-161 0-172l19 11Z"/></g>`;
// солнце лежит на своём слое: когда оно садится, холмы и облака не перерисовываются
const sky = s => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${s}</svg>`;
$('#far').innerHTML = sky(`${cloud(250, 300, 1.2)}${cloud(1180, 250, 1.35)}`) + sky(`<defs><radialGradient id="orb" cx=".34" cy=".28" r=".85"><stop stop-color="var(--orb1)"/><stop offset="1" stop-color="var(--orb2)"/></radialGradient></defs><circle data-w="sun" cx="800" cy="410" r="168" fill="url(#orb)"/>`) + sky(`${cloud(560, 395, .8)}${cloud(960, 372, .95)}${cloud(40, 430, 1)}${cloud(1390, 430, .9)}
<g data-w="hill"><path d="${wave(505, 26, 190, .6)}" fill="var(--hill1)"/>${lines(505, 26, 190, .6, 12, 6)}</g>
<path data-w="bushes" d="${bushes()}" fill="var(--hill2)"/>
<g data-w="lake"><path d="M-20 560h1640v340H-20Z" fill="var(--water)"/><g stroke="var(--shine)" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="M700 574h200M730 586h150M676 598h70M790 600h120M740 612h90"/></g></g>
<path data-w="hill" d="${wave(640, -24, 250, 1)}" fill="var(--ridge)"/>${lines(640, -24, 250, 1, 14, 8)}${bench(668)}${lamp(962)}`);
$('#far').children[1].id = 'sun';
const G = x => 16 + 44 * ((x - .5) * 2) ** 2; // край земли в сотых долях высоты слоя (из 300)
{
  const r = rng(5); let d = '', x = 0; while (x <= 1600) { const y = G(x / 1600); d += `${d ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(1)}`; if (r() > .35) d += `l3 ${(-6 - r() * 9).toFixed(1)}l4 ${(6 + r() * 7).toFixed(1)}`; x += 9 + r() * 12; }
  $('#ground').innerHTML = `<svg viewBox="0 0 1600 300" preserveAspectRatio="none"><path data-w="grass" d="${d}V300H0Z" fill="var(--ground)"/></svg>`;
}

/* деревья: ветки рисуем сужающимися кривыми, крону — зубчатыми пятнами в три тона */
function tree(seed) {
  const r = rng(seed), wood = [], tips = [];
  const limb = (x0, y0, cx, cy, x1, y1, w0, w1) => { const n = (ax, ay, bx, by, w) => { const l = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / l * w / 2, (bx - ax) / l * w / 2]; }, a = n(x0, y0, cx, cy, w0), b = n(x0, y0, x1, y1, (w0 + w1) / 2), c = n(cx, cy, x1, y1, w1), f = v => v.toFixed(1); wood.push(`M${f(x0 + a[0])} ${f(y0 + a[1])}Q${f(cx + b[0])} ${f(cy + b[1])} ${f(x1 + c[0])} ${f(y1 + c[1])}L${f(x1 - c[0])} ${f(y1 - c[1])}Q${f(cx - b[0])} ${f(cy - b[1])} ${f(x0 - a[0])} ${f(y0 - a[1])}Z`); };
  const twig = (x, y, a, len, w, k) => { const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len, b = a + (r() - .5) * 1.2; limb(x, y, x + Math.cos(b) * len * .55, y + Math.sin(b) * len * .55, x1, y1, w, w * .45); if (k) for (let i = 0; i < 2 + (r() > .5); i++) twig(x1, y1, a + (r() - .5) * 1.9, len * (.6 + r() * .25), w * .45, k - 1); else tips.push([x1, y1, 34 + r() * 26]); };
  limb(70, 930, 170, 660, 186, 440, 112, 52); limb(184, 470, 230, 270, 330, 160, 50, 22); limb(186, 460, 120, 330, 62, 210, 36, 16); limb(176, 560, 250, 440, 356, 348, 32, 10); limb(326, 166, 430, 80, 560, 78, 24, 8); limb(330, 165, 372, 70, 392, -20, 20, 8); limb(64, 214, 20, 150, -30, 90, 16, 7); limb(64, 214, 110, 130, 150, 40, 14, 6);
  [[560, 78, .1], [560, 78, -.5], [470, 84, .7], [470, 80, -1.2], [392, 0, -.4], [356, 348, -.7], [356, 348, .2], [290, 395, -1.3], [330, 165, -1.9], [250, 270, -2.3], [62, 210, 2.6], [62, 210, -2.5], [150, 40, -1.4], [150, 40, -.3], [110, 330, 3], [120, 120, -2]].forEach(([x, y, a]) => twig(x, y, a, 62 + r() * 26, 10, 1));
  [[40, 60, 92], [150, 10, 96], [270, 40, 88], [390, 10, 92], [510, 20, 78], [610, 50, 56], [40, 190, 74], [200, 130, 70], [20, 320, 60], [420, 330, 46]].forEach(t => tips.push(t));
  const ok = tips.filter(([x, y]) => !(x > 440 && y > 130) && y < 400);
  // пучок: плотная середина и листики по кругу, каждый смотрит наружу
  const one = (x, y, a, z) => { const c = Math.cos(a), n = Math.sin(a), f = (u, v) => `${(x + u * c - v * n).toFixed(1)} ${(y + u * n + v * c).toFixed(1)}`; return `M${f(-z, 0)}Q${f(-z * .1, -z * .85)} ${f(z * 1.2, 0)}Q${f(-z * .1, z * .85)} ${f(-z, 0)}Z`; };
  const blob = (x, y, s) => { let d = s > 14 ? `M${(x - s * .8).toFixed(1)} ${y.toFixed(1)}a${(s * .8).toFixed(1)} ${(s * .62).toFixed(1)} 0 1 0 ${(s * 1.6).toFixed(1)} 0a${(s * .8).toFixed(1)} ${(s * .62).toFixed(1)} 0 1 0 ${(-s * 1.6).toFixed(1)} 0Z` : ''; const n = s > 14 ? Math.round(8 + s / 3) : 1; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * .5, q = s * (.72 + r() * .3); d += one(x + (n > 1 ? Math.cos(a) * q : 0), y + (n > 1 ? Math.sin(a) * q * .8 : 0), a + (r() - .5) * 1.5, s > 14 ? 9 + r() * 7 : 8 + r() * 4); } return d; };
  const back = Array(6).fill(''), mid = Array(6).fill(''), top = Array(6).fill('');
  ok.forEach(([x, y, s], i) => { const g = i % 6; back[g] += blob(x + 8, y + 14, s); if (r() > .28) mid[g] += blob(x - 4, y - 6, s * .8); if (r() > .35) top[g] += blob(x - s * .28, y - s * .34, s * .4); for (let k = 0; k < 4; k++) { const a = r() * 6.283; mid[g] += blob(x + Math.cos(a) * s * 1.25, y + Math.sin(a) * s, 5 + r() * 5); } });
  const lay = (arr, c) => arr.map((d, g) => `<g class="fol" data-g="${g}"><path data-w="leaves" d="${d}" fill="var(--${c})"/></g>`).join('');
  return `<svg viewBox="0 0 700 900" preserveAspectRatio="xMinYMin meet">${lay(back, 'l1')}<path data-w="branch" d="${wood.join('')}" fill="var(--bark)"/>${lay(mid, 'l2')}${lay(top, 'l3')}</svg>`;
}
$('#treeL').innerHTML = tree(11); $('#treeR').innerHTML = tree(29);
const folio = $$('.fol');

/* ---------- листья на canvas ---------- */
const stage = $('#stage'), hero = $('#hero'), cv = $('#leaves'), cx = cv.getContext('2d'), sun = $('#sun');
let W = 0, H = 0, tones = [], LEAVES = [], DRIFT = [];
function setLeaves() {
  const r = rng(42), small = W < 760, n = small ? 34 : 64, side = small ? .34 : .4; LEAVES = []; DRIFT = [];
  for (let i = 0; i < n; i++) { const left = r() < .5, x = r() * side, x1 = clamp((left ? x : 1 - x) + (r() - .4) * .3, .02, .98); LEAVES.push({ x0: left ? x : 1 - x, y0: r() * (small ? .16 : .3), x1, d: r(), s: r() * .55, len: .3 + r() * .15, rot: r() * 6, sw: 14 + r() * 26, ph: r() * 6, z: (small ? 8 : 10) + r() * 8, c: r() < .24 ? 3 + (r() * 5 | 0) : 1 + (r() * 2 | 0) }); }
  const step = small ? 34 : 50; [...'ENGLISH'].forEach((ch, i) => LEAVES.push({ x0: .08 + (i % 2 ? .78 : 0) + r() * .08, y0: .12 + r() * .1, x1: .5 + (i - 3) * step / W, py: H - (small ? 46 : 40), s: .06 + i * .075, len: .42, rot: 5, sw: 30, ph: i, z: small ? 17 : 24, c: 3 + i % 5, ch }));
  for (let i = 0; i < (small ? 5 : 9); i++) DRIFT.push({ x: r(), t: r(), v: .035 + r() * .03, sw: 24 + r() * 30, ph: r() * 6, z: 8 + r() * 6, c: 1 + (r() * 2 | 0) });
}
function size() { const b = stage.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; cv.width = W * k; cv.height = H * k; cx.setTransform(k, 0, 0, k, 0, 0); setLeaves(); }
function readTones() { const s = getComputedStyle(root); tones = ['--l1', '--l2', '--l3'].map(v => s.getPropertyValue(v).trim()).concat(FRIENDS.map(f => f.m)); }
function leaf(x, y, z, a, c, ch, up) {
  cx.save(); cx.translate(x, y); cx.rotate(a * up); cx.fillStyle = tones[c]; cx.beginPath(); cx.moveTo(-z, 0); cx.bezierCurveTo(-z * .5, -z * .95, z * .5, -z * .85, z * 1.15, 0); cx.bezierCurveTo(z * .5, z * .85, -z * .5, z * .95, -z, 0); cx.fill();
  cx.strokeStyle = tones[c]; cx.lineWidth = Math.max(1.5, z * .12); cx.beginPath(); cx.moveTo(-z * .9, 0); cx.lineTo(-z * 1.5, z * .15); cx.stroke();
  if (ch) { cx.fillStyle = '#17110d'; cx.font = `600 ${z * 1.05}px Poppins,sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(ch, z * .02, z * .06); }
  else { cx.strokeStyle = '#0000002e'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(-z * .8, 0); cx.lineTo(z * .8, 0); cx.stroke(); }
  cx.restore();
}
function drawLeaves(p, now) {
  cx.clearRect(0, 0, W, H); const gh = $('#ground').offsetHeight, gt = H - gh;
  for (const l of LEAVES) { const t = clamp((p - l.s) / l.len); if (!t) continue; const air = 1 - smooth(clamp((t - .75) / .25)), y1 = l.py || gt + gh * (G(l.x1) / 300 + .05 + l.d * .72), y = lerp(l.y0 * H, y1, Math.pow(t, 1.25)), x = lerp(l.x0, l.x1, smooth(t)) * W + Math.sin(t * 9 + l.ph) * l.sw * air * Math.min(1, t * 5); leaf(x, y, l.z, l.rot + Math.sin(t * 9 + l.ph) * .9 + t * 3, l.c, l.ch, l.ch ? air : 1); }
  if (!still) for (const l of DRIFT) { const t = (l.t + now / 1000 * l.v) % 1, fade = Math.min(1, t * 6, (1 - t) * 8); cx.globalAlpha = fade; leaf(l.x * W + Math.sin(t * 14 + l.ph) * l.sw, (.08 + t * .72) * H, l.z, Math.sin(t * 14 + l.ph) * .9 + l.ph, l.c, '', 1); cx.globalAlpha = 1; }
}

/* ---------- книга ---------- */
const book = $('#book'), reading = $('#reading'), marks = $('#marks'), N = FRIENDS.length;
const page = f => `<div class="face" style="--c:${f.m}"><h3>${f.name}</h3><p class="lead">${f.lead}</p><ul>${f.list.map(x => `<li>${x}</li>`).join('')}</ul>${f.lock ? `<p class="lock">${f.lock}</p>` : ''}<a class="go" href="${f.url}" target="_blank" rel="noopener">Открыть</a></div>`;
const plate = f => f ? `<div class="face back">${cube(f.id, f)}</div>` : '<div class="face back"></div>';
book.innerHTML = `<div class="under"></div><div class="sheet cover"><div class="face"><svg class="em" viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M7 33C4 16 14 5 35 5c1 20-9 31-25 27Z"/><path fill="none" stroke="var(--cover)" stroke-width="1.800" stroke-linecap="round" d="M5 36 26 14M14 26l1-9M19 21l9 0"/></svg><h2>Пять друзей<span>и английский</span></h2><p>Листай вниз, книга откроется.</p></div>${plate(FRIENDS[0])}</div>` + FRIENDS.map((f, i) => `<div class="sheet">${page(f)}${plate(FRIENDS[i + 1])}</div>`).join('');
marks.innerHTML = FRIENDS.map((f, i) => `<button style="--c:${f.m}" data-i="${i}" aria-label="Страница: ${f.name}" title="${f.name}"></button>`).join('');
const sheets = $$('.sheet', book); let open = -1;
if (still) reading.classList.add('flat');
const span = () => reading.offsetHeight - innerHeight;
function turn(q) {
  const raw = q * (N + .5); let idx = 0;
  sheets.forEach((s, k) => { const t = k < N ? smooth(clamp((raw - k - .25) / .5)) : 0, a = -180 * t; s.style.transform = `rotateY(${a}deg)`; s.style.zIndex = t > .5 ? k + 1 : 40 - k; if (t > .5) idx = k + 1; });
  book.style.setProperty('--open', smooth(clamp((raw - .25) / .5)));
  if (idx !== open) { open = idx; sheets.forEach((s, k) => { s.children[0].inert = k !== idx; s.children[1].inert = true; }); $$('button', marks).forEach((b, i) => b.setAttribute('aria-current', i === idx - 1)); }
}
marks.onclick = e => { const b = e.target.closest('button'); if (b) scrollTo({ top: reading.offsetTop + span() * (+b.dataset.i + 1) / (N + .5) }); };

/* ---------- общий кадр ---------- */
let p = 0, q = 0, seen = true, busy = false, last = 0;
const targets = () => [clamp(scrollY / Math.max(1, hero.offsetHeight - stage.offsetHeight)), clamp((scrollY - reading.offsetTop) / Math.max(1, span()))];
function paint(now) {
  if (seen) { drawLeaves(p, now); sun.style.transform = `translateY(${(p * 175).toFixed(1)}px)`; folio.forEach(g => { g.style.opacity = +g.dataset.g > 5 - p * 3.4 ? 0 : 1; }); }
  if (!still) turn(q);
}
function frame(now) {
  const [a, b] = targets(), k = 1 - Math.exp(-Math.min(200, Math.max(0, now - last)) / 100); last = now; p = Math.abs(a - p) < .0008 ? a : lerp(p, a, k); q = Math.abs(b - q) < .0004 ? b : lerp(q, b, k); paint(now);
  busy = !document.hidden && (seen || p !== a || q !== b); if (busy) requestAnimationFrame(frame);
}
const wake = () => { if (!busy && !still) { busy = true; last = performance.now() - 16; requestAnimationFrame(frame); } };
new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(stage);
addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { size(); if (still) drawLeaves(1, 0); else wake(); }, 120); });

/* ---------- цвета ---------- */
const themes = $$('.themes button');
function setTheme(t) { root.dataset.theme = t; themes.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); readTones(); $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--sky1').trim(); if (still) drawLeaves(1, 0); }
themes.forEach(b => b.onclick = () => { const go = () => setTheme(b.dataset.t); store.set('keoda-theme', b.dataset.t); if (!document.startViewTransition || still || document.hidden) return go(); const v = document.startViewTransition(go); [v.ready, v.finished].forEach(x => x.catch(() => {})); });
size(); setTheme(['graphite', 'garden', 'night'].includes(root.dataset.theme) ? root.dataset.theme : 'graphite');
if (still) drawLeaves(1, 0); else { [p, q] = targets(); paint(0); wake(); }
document.fonts?.ready.then(() => still && drawLeaves(1, 0));

/* ---------- глаза ---------- */
const eyes = $$('.friends svg').map(s => ({ s, p: $$('.pup', s) }));
const look = (x, y) => eyes.forEach(e => { if (!e.p.length) return; const b = e.s.getBoundingClientRect(), dx = x - b.left - b.width / 2, dy = y - b.top - b.height * .55, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 160) * 8; e.p.forEach(g => { g.style.transform = `translate(${(dx / l * k).toFixed(1)}px,${(dy / l * k).toFixed(1)}px)`; }); });
if (!still) {
  let mx = 0, my = 0, wait = false;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!wait && seen) { wait = true; requestAnimationFrame(() => { wait = false; look(mx, my); }); } }, { passive: true });
  if (!matchMedia('(hover:hover)').matches) setInterval(() => seen && !document.hidden && look(Math.random() * innerWidth, Math.random() * innerHeight), 2600);
}

/* ---------- табличка в углу ---------- */
const RU = { leaves: 'листья', branch: 'ветка', sun: 'солнце', moon: 'луна', cloud: 'облако', hill: 'холм', lake: 'озеро', bushes: 'кусты', bench: 'скамейка', books: 'книги', 'street lamp': 'фонарь', grass: 'трава' };
const pop = $('#pop'), order = ['leaves', 'bench', 'sun', 'lake', 'street lamp', 'branch', 'cloud', 'hill', 'books', 'grass', 'bushes']; let at = 0, hide;
function show(w, ms = 7000) { if (w === 'sun' && root.dataset.theme === 'night') w = 'moon'; $('#popW').textContent = w; $('#popR').textContent = RU[w]; pop.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => pop.classList.remove('on'), ms); }
$('#popCard').setAttribute('aria-live', 'polite');
$('#popB').onclick = () => { at = (at + 1) % order.length; show(order[at]); };
stage.addEventListener('click', e => { const t = e.target.closest('[data-w]'); if (t) show(t.dataset.w); });
$('#popS').onclick = () => { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance($('#popW').textContent); u.lang = 'en-GB'; u.rate = .85; speechSynthesis.speak(u); show($('#popW').textContent); };
setTimeout(() => show('leaves', 9000), still ? 0 : 1400);

/* ---------- план на день ---------- */
const PLAN = [['random', 5, 'Возьми пять новых слов и скажи каждое вслух.'], ['shadow', 10, 'Повторяй короткий ролик сразу за голосом.'], ['decada', 15, 'Пройди один шаг дня: правило, практику или текст.']];
const D = new Date(), today = `${D.getFullYear()}-${D.getMonth() + 1}-${D.getDate()}`; let done = [0, 0, 0];
try { const s = JSON.parse(store.get('keoda-day')); if (s && s.d === today && Array.isArray(s.s)) done = PLAN.map((_, i) => s.s[i] ? 1 : 0); } catch {}
$('#steps').innerHTML = PLAN.map(([id, min, text], i) => { const f = FRIENDS.find(x => x.id === id); return `<div class="step" style="--c:${f.m}"><input type="checkbox" id="s${i}" ${done[i] ? 'checked' : ''}><label for="s${i}"><b>${min} минут: ${f.name}</b><span>${text}</span></label><a href="${f.url}" target="_blank" rel="noopener" aria-label="Открыть ${f.name}">Открыть</a><div class="track"><i style="width:${min / 15 * 100}%"></i></div></div>`; }).join('');
const mood = () => { const n = done.reduce((a, b) => a + b, 0); $('#mood').innerHTML = cube('s' + n, VIOLET); $('#dayText').textContent = ['Отмечай сделанное, и кубик проснётся.', 'Один шаг есть. Осталось два.', 'Остался один шаг.', 'Всё сделано. Завтра отметки начнутся заново.'][n]; };
$('#steps').onchange = e => { done[+e.target.id.slice(1)] = e.target.checked ? 1 : 0; store.set('keoda-day', JSON.stringify({ d: today, s: done })); mood(); }; mood();
}
