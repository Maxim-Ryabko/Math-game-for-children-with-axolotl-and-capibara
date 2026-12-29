/* Все рисунки игры: герои, наряды, предметы, фоны и чертежи к задачам. Каждая функция возвращает строку SVG. */

let uid = 0;   // у каждого рисунка свои id, иначе спрятанный экран ломает обрезку у остальных

/* ---------- Мандарин нужен везде: еда, счёт, украшение Капи ---------- */
function mand(x, y, r) {
  return `<g transform="translate(${x} ${y}) scale(${r / 17})"><circle r="17" fill="#ff9420"/><path d="M-15 8A17 17 0 0 0 16 5A20 20 0 0 1-15 8Z" fill="#e8730c"/><ellipse cx="-6" cy="-7" rx="5" ry="3.4" fill="#ffc37a" transform="rotate(-35 -6 -7)"/><path d="M0-15Q4-27 17-25Q14-14 0-15Z" fill="#3f9b46"/><path d="M0-14V-20" stroke="#5c4320" stroke-width="3" stroke-linecap="round"/></g>`;
}

/* ---------- Наряды. Нарисованы в координатах героя, поэтому просто кладутся сверху ---------- */
const flower = (x, y, c) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-7" r="6.5" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffd34d"/></g>`;
const ITEMS = [
  { id: 'cap', who: 'axo', slot: 'head', price: 15, name: 'Кепка', vb: '66 18 142 56',
    svg: '<path d="M74 60C74 22 166 22 166 60Z" fill="#159aa3"/><path d="M120 31C112 40 110 50 110 60H130C130 50 128 40 120 31Z" fill="#0c7780"/><path d="M146 52C176 48 200 56 204 68C184 70 164 68 142 62Z" fill="#0c7780"/><circle cx="120" cy="30" r="5" fill="#ffd34d"/>' },
  { id: 'bow', who: 'axo', slot: 'neck', price: 25, name: 'Бабочка', vb: '78 130 84 44',
    svg: '<path d="M120 152L90 136Q82 152 90 168ZM120 152L150 136Q158 152 150 168Z" fill="#ff7a1f"/><path d="M120 152L96 148V158ZM120 152L144 148V158Z" fill="#d95806"/><circle cx="120" cy="152" r="7" fill="#d95806"/>' },
  { id: 'specs', who: 'axo', slot: 'face', price: 40, name: 'Круглые очки', vb: '46 68 148 60',
    svg: '<g fill="#fff" fill-opacity=".3" stroke="#23365c" stroke-width="6"><circle cx="76" cy="98" r="22"/><circle cx="164" cy="98" r="22"/><path d="M98 94Q120 84 142 94" fill="none"/></g>' },
  { id: 'crown', who: 'axo', slot: 'head', price: 70, name: 'Корона', vb: '68 2 104 60',
    svg: '<path d="M82 58L74 18L100 38L120 8L140 38L166 18L158 58Q120 68 82 58Z" fill="#ffc52e"/><path d="M81 50Q120 60 159 50L158 58Q120 68 82 58Z" fill="#e39a0c"/><circle cx="120" cy="42" r="6" fill="#e5484d"/><circle cx="96" cy="44" r="4" fill="#159aa3"/><circle cx="144" cy="44" r="4" fill="#159aa3"/>' },
  { id: 'grad', who: 'axo', slot: 'head', price: 120, name: 'Шапка учёного', vb: '46 0 150 72',
    svg: '<path d="M84 34V58Q120 72 156 58V34Z" fill="#1b2a4a"/><path d="M120 6L190 30L120 54L50 30Z" fill="#2c4374"/><path d="M120 30L182 33V56" fill="none" stroke="#ffc52e" stroke-width="4" stroke-linecap="round"/><circle cx="182" cy="60" r="6" fill="#ffc52e"/>' },
  { id: 'straw', who: 'capy', slot: 'head', price: 15, name: 'Соломенная шляпа', vb: '32 8 138 60', lift: 28,
    svg: '<path d="M66 52C66 8 136 8 136 52Z" fill="#f4d27a"/><path d="M66 50Q101 62 136 50V40Q101 52 66 40Z" fill="#e5484d"/><ellipse cx="101" cy="54" rx="64" ry="10" fill="#e9bd56"/>' },
  { id: 'scarf', who: 'capy', slot: 'neck', price: 25, name: 'Полосатый шарф', vb: '92 100 90 108',
    svg: '<g fill="none" stroke-width="21"><path d="M150 146L158 194" stroke="#c9363b"/><path d="M150 146L158 194" stroke="#fff" stroke-dasharray="7 11"/><path d="M106 157Q150 158 157 108" stroke="#e5484d"/><path d="M106 157Q150 158 157 108" stroke="#fff" stroke-dasharray="8 13"/></g>' },
  { id: 'shades', who: 'capy', slot: 'face', price: 40, name: 'Тёмные очки', vb: '50 62 84 50',
    svg: '<path d="M70 72H114V84Q112 102 92 102Q72 102 70 84Z" fill="#17212f"/><path d="M78 78L90 78L80 92Z" fill="#5d7391"/><path d="M114 76L130 70M70 76L56 74" stroke="#17212f" stroke-width="6" stroke-linecap="round"/>' },
  { id: 'wreath', who: 'capy', slot: 'head', price: 70, name: 'Венок', vb: '42 28 116 50', lift: 8,
    svg: '<path d="M54 62Q100 32 148 66" fill="none" stroke="#3f9b46" stroke-width="8" stroke-linecap="round"/>' + flower(56, 60, '#fff') + flower(78, 50, '#ff8fb0') + flower(101, 47, '#fff') + flower(124, 52, '#ff8fb0') + flower(145, 64, '#fff') },
  { id: 'party', who: 'capy', slot: 'head', price: 120, name: 'Праздничный колпак', vb: '62 -8 80 66', lift: 44,
    svg: '<path d="M70 52L101-4L133 52Q101 62 70 52Z" fill="#7b57d1"/><path d="M83 28L119 28L126 40L77 40Z" fill="#ffd34d"/><circle cx="101" cy="48" r="4" fill="#fff"/><circle cx="101" cy="16" r="4" fill="#fff"/>' }
];

/* ---------- Аксик ---------- */
function gill(x, y, a, len) {   // перистая жабра: стебель и бахрома
  let f = '';
  for (let i = 1; i <= 6; i++) { const t = i / 6 * len, h = 14 - i * 1.3; f += `M${t - 4} 0L${t + 3} ${-h}M${t - 4} 0L${t + 3} ${h}`; }
  return `<g transform="translate(${x} ${y}) rotate(${a})"><g class="gill"><path d="${f}" stroke="#e2436d" stroke-width="5.5" stroke-linecap="round" fill="none"/><path d="M-6 0H${len}" stroke="#f77896" stroke-width="10" stroke-linecap="round"/></g></g>`;
}
function axo(wear = {}) {
  const c = 'ax' + ++uid, it = s => (ITEMS.find(i => i.id === wear[s] && i.who === 'axo') || { svg: '' }).svg;
  return `<svg class="hero axo" viewBox="0 0 240 240" role="img" aria-label="Аксолотль Аксик"><defs><clipPath id="${c}"><path d="M120 46C168 46 196 70 196 100C196 132 164 150 120 150C76 150 44 132 44 100C44 70 72 46 120 46Z"/></clipPath></defs>
<g class="tail"><path d="M136 214C182 228 236 208 234 152C233 134 216 132 210 148C202 172 180 182 142 172Z" fill="#ffd0db"/><path d="M138 208C178 216 214 198 219 160C220 152 214 152 211 160C202 184 176 192 142 182Z" fill="#ff9db4"/></g>
${gill(62, 72, -148, 46)}${gill(50, 95, 180, 44)}${gill(60, 118, 153, 44)}${gill(178, 72, -32, 46)}${gill(190, 95, 0, 44)}${gill(180, 118, 27, 44)}
<ellipse cx="98" cy="222" rx="17" ry="10" fill="#f58ba5"/><ellipse cx="142" cy="222" rx="17" ry="10" fill="#f58ba5"/>
<path d="M92 138C74 164 74 204 94 217C106 225 134 225 146 217C166 204 166 164 148 138Z" fill="#ffb1c3"/><path d="M104 146C92 168 94 200 106 210C114 216 126 216 134 210C146 200 148 168 136 146Z" fill="#ffdbe3"/>
<g class="arm l" stroke="#ff9db4" stroke-linecap="round" fill="none"><path d="M90 164L66 180" stroke-width="16"/><path d="M66 180L54 178M66 180L57 188M66 180L66 192" stroke-width="7"/></g>
<g class="arm r" stroke="#ff9db4" stroke-linecap="round" fill="none"><path d="M150 164L174 180" stroke-width="16"/><path d="M174 180L186 178M174 180L183 188M174 180L174 192" stroke-width="7"/></g>
<g clip-path="url(#${c})"><rect x="40" y="40" width="160" height="116" fill="#ffb1c3"/><path d="M40 112C70 146 170 146 200 112V160H40Z" fill="#fb95ae"/><ellipse cx="104" cy="60" rx="46" ry="11" fill="#ffd0db"/></g>
<ellipse cx="62" cy="118" rx="13" ry="8" fill="#ff6f92" opacity=".55"/><ellipse cx="178" cy="118" rx="13" ry="8" fill="#ff6f92" opacity=".55"/>
<g class="eyes"><circle cx="76" cy="98" r="11" fill="#3a1726"/><circle cx="164" cy="98" r="11" fill="#3a1726"/><circle cx="72.500" cy="94" r="4" fill="#fff"/><circle cx="160.500" cy="94" r="4" fill="#fff"/></g>
<path class="joy" d="M64 101Q76 85 88 101M152 101Q164 85 176 101" fill="none" stroke="#3a1726" stroke-width="6" stroke-linecap="round"/>
<path class="m-smile" d="M92 112Q120 134 148 112" fill="none" stroke="#a32a4b" stroke-width="5" stroke-linecap="round"/>
<path class="m-open" d="M92 110Q120 118 148 110Q146 142 120 142Q94 142 92 110Z" fill="#a32a4b"/><path class="m-open" d="M104 134Q120 124 136 134Q130 142 120 142Q110 142 104 134Z" fill="#ff8fa9"/>
<path class="m-oh" d="M100 126Q120 112 140 126" fill="none" stroke="#a32a4b" stroke-width="5" stroke-linecap="round"/>
<g fill="#f27a98"><circle cx="112" cy="72" r="2.500"/><circle cx="128" cy="68" r="2.500"/><circle cx="138" cy="77" r="2.500"/></g>
${it('neck')}${it('face')}${it('head')}</svg>`;
}

/* ---------- Капи ---------- */
function capy(wear = {}, dive = false) {
  const c = 'cp' + ++uid, find = s => ITEMS.find(i => i.id === wear[s] && i.who === 'capy') || { svg: '', lift: 0 }, hat = find('head');
  return `<svg class="hero capy" viewBox="0 -46 280 286" role="img" aria-label="Капибара Капи"><defs><clipPath id="${c}h"><path d="M34 66C46 50 88 40 118 50C146 60 156 92 148 120C140 146 108 156 74 154C44 153 20 144 18 116C16 94 22 78 34 66Z"/></clipPath><clipPath id="${c}b"><path d="M112 118C130 82 190 74 228 92C264 108 274 150 265 188C260 208 242 216 214 216H136C112 216 98 198 98 170C98 150 104 132 112 118Z"/></clipPath></defs>
<g fill="#70492a"><rect x="142" y="190" width="28" height="44" rx="12"/><rect x="204" y="190" width="28" height="44" rx="12"/></g>
<g clip-path="url(#${c}b)"><rect x="90" y="70" width="190" height="160" fill="#b57e4a"/><path d="M90 178C140 206 220 204 280 160V230H90Z" fill="#94632f"/><path d="M130 92C160 80 210 80 240 102C210 92 160 92 130 104Z" fill="#cf9a63"/></g>
<g stroke="#94632f" stroke-width="4" stroke-linecap="round"><path d="M196 118L204 124M216 132L224 138M186 146L194 152M232 158L238 165M206 164L213 170"/></g>
<g fill="#a5703e"><rect x="112" y="194" width="30" height="42" rx="13"/><rect x="230" y="190" width="30" height="46" rx="13"/></g>
<ellipse cx="132" cy="50" rx="13" ry="16" fill="#94632f" transform="rotate(24 132 50)"/><ellipse cx="131" cy="52" rx="6" ry="9" fill="#6a4324" transform="rotate(24 131 52)"/>
<g clip-path="url(#${c}h)"><rect x="10" y="36" width="150" height="124" fill="#c38c56"/><path d="M10 134C60 156 120 150 160 108V164H10Z" fill="#a5703e"/><path d="M8 60C44 62 56 88 52 116C50 140 34 152 8 156Z" fill="#94632f"/><path d="M50 54C80 44 112 46 130 60C104 54 78 54 54 62Z" fill="#dba974"/></g>
<path d="M20 86C20 74 44 72 48 82C50 92 36 98 28 96C22 95 20 92 20 86Z" fill="#4f3018"/><ellipse cx="30" cy="82" rx="5" ry="2.500" fill="#8b6340"/>
<path class="m-smile" d="M22 122Q46 138 74 122" fill="none" stroke="#4f3018" stroke-width="5" stroke-linecap="round"/>
<path class="m-open" d="M22 118Q48 126 76 116Q72 144 48 144Q28 143 22 118Z" fill="#4f3018"/><path class="m-open" d="M38 122L56 122L55 130H40Z" fill="#fff"/>
<path class="m-oh" d="M24 130Q48 118 72 129" fill="none" stroke="#4f3018" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="96" cy="114" rx="13" ry="8" fill="#f08a5b" opacity=".5"/>
<g class="eyes"><circle cx="92" cy="85" r="10.500" fill="#2a180b"/><circle cx="88" cy="81" r="3.800" fill="#fff"/><path d="M80 77Q92 67 104 77" fill="none" stroke="#94632f" stroke-width="4" stroke-linecap="round"/></g>
<path class="joy" d="M80 88Q92 74 104 88" fill="none" stroke="#2a180b" stroke-width="6" stroke-linecap="round"/>
${find('neck').svg}${find('face').svg}${hat.svg}<g class="fruit">${mand(101, 33 - (hat.lift || 0), 18)}</g>
${dive ? '<circle cx="88" cy="78" r="100" fill="#d9fbff" fill-opacity=".2" stroke="#e9feff" stroke-width="5"/><path d="M18 44Q34 8 70-6" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>' : ''}</svg>`;
}

/* ---------- Предметы для счёта ---------- */
const THINGS = {
  mandarin: { n: ['мандарин', 'мандарина', 'мандаринов'], svg: mand(20, 23, 14) },
  fish: { n: ['рыбка', 'рыбки', 'рыбок'], svg: '<path d="M28 20L39 11V29Z" fill="#e08a00"/><ellipse cx="17" cy="20" rx="15" ry="10.500" fill="#ffc02e"/><path d="M3 24Q17 34 31 23Q17 28 3 24Z" fill="#e08a00"/><path d="M17 10Q22 20 17 30" stroke="#fff" stroke-width="3.500" fill="none"/><circle cx="9" cy="17" r="2.400" fill="#2a180b"/>' },
  shell: { n: ['ракушка', 'ракушки', 'ракушек'], svg: '<path d="M20 36L14 31H26Z" fill="#a24fc0"/><path d="M20 33C6 30 0 18 6 9C10 3 30 3 34 9C40 18 34 30 20 33Z" fill="#c77be0"/><path d="M20 32V6M18 32L9 9M22 32L31 9" stroke="#f0d3fa" stroke-width="2.500" stroke-linecap="round"/>' },
  star: { n: ['звезда', 'звезды', 'звёзд'], svg: '<path d="M20 3L25 14L37 15.500L28 23.500L31 36L20 29.500L9 36L12 23.500L3 15.500L15 14Z" fill="#ff6b57" stroke="#ff6b57" stroke-width="4" stroke-linejoin="round"/><g fill="#ffc6bb"><circle cx="20" cy="12" r="1.800"/><circle cx="20" cy="21" r="2.200"/><circle cx="12" cy="18" r="1.600"/><circle cx="28" cy="18" r="1.600"/><circle cx="15" cy="29" r="1.600"/><circle cx="25" cy="29" r="1.600"/></g>' },
  duck: { n: ['уточка', 'уточки', 'уточек'], svg: '<path d="M4 23C10 24 15 22 17 20H33C40 24 36 35 24 35H15C8 35 4 30 4 23Z" fill="#ffd83d" transform="matrix(-1 0 0 1 40 0)"/><circle cx="14" cy="14" r="9" fill="#ffd83d"/><path d="M6 14L0 17L7 19Z" fill="#ff7a1f"/><circle cx="11.500" cy="12" r="2" fill="#2a180b"/><path d="M20 26Q28 32 33 24" stroke="#e0a800" stroke-width="3" fill="none" stroke-linecap="round"/>' }
};
const thing = (k, cls = '') => `<svg class="th ${cls}" viewBox="0 0 40 40" aria-hidden="true">${THINGS[k].svg}</svg>`;
const objs = (k, n, off = 0) => `<span class="objs">${Array.from({ length: n }, (_, i) => thing(k, i >= n - off ? 'off' : '')).join('')}</span>`;
const groups = (k, g, n) => `<span class="grps">${`<span class="grp">${objs(k, n)}</span>`.repeat(g)}</span>`;
const tenFrame = (k, n) => `<span class="grps"><span class="grp ten">${objs(k, 10)}</span>${n > 10 ? `<span class="grp ten">${objs(k, n - 10)}</span>` : ''}</span>`;

const SHAPES = {
  'круг': '<circle cx="50" cy="50" r="38"/>',
  'квадрат': '<rect x="15" y="15" width="70" height="70" rx="4"/>',
  'треугольник': '<path d="M50 12L90 84H10Z"/>',
  'прямоугольник': '<rect x="6" y="27" width="88" height="46" rx="4"/>',
  'овал': '<ellipse cx="50" cy="50" rx="44" ry="26"/>',
  'звезду': '<path d="M50 8L62 38L94 40L69 60L78 92L50 74L22 92L31 60L6 40L38 38Z"/>',
  'сердце': '<path d="M50 88C10 60 4 38 14 24C26 8 44 14 50 30C56 14 74 8 86 24C96 38 90 60 50 88Z"/>'
};
const shape = (k, c) => `<svg class="shp" viewBox="0 0 100 100" fill="${c}" aria-hidden="true">${SHAPES[k]}</svg>`;

/* ---------- Чертежи ---------- */
const INK = '#0b3f4a';
const svg = (w, h, s) => `<svg class="fig${w === h ? ' sq' : ''}" viewBox="0 0 ${w} ${h}" style="--w:${w}px" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${s}</svg>`;
const txt = (x, y, s, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${INK}" stroke="none">${s}</text>`;

function clock(h, m) {
  let s = '<circle cx="80" cy="80" r="74" fill="#fff" stroke-width="7" stroke="#ff9420"/>';
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; s += txt((80 + 57 * Math.sin(a)).toFixed(1), (80 - 57 * Math.cos(a) + 6).toFixed(1), i); }
  const hand = (deg, l, w, c) => { const a = deg * Math.PI / 180; return `<path d="M80 80L${(80 + l * Math.sin(a)).toFixed(1)} ${(80 - l * Math.cos(a)).toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`; };
  return svg(160, 160, s + hand(h % 12 * 30 + m / 2, 29, 9, INK) + hand(m * 6, 45, 5, '#e2436d') + `<circle cx="80" cy="80" r="6" fill="${INK}" stroke="none"/>`);
}
function rect(a, b, la, lb, grid) {   // a: ширина, b: высота
  const k = Math.min(190 / a, 104 / b), w = a * k, h = b * k; let g = '';
  if (grid) { for (let i = 1; i < a; i++) g += `M${20 + i * k} 24V${24 + h}`; for (let i = 1; i < b; i++) g += `M20 ${24 + i * k}H${20 + w}`; }
  return svg(w + 80, h + 32, `<rect x="20" y="24" width="${w}" height="${h}" fill="#c9f1e6"/>${g ? `<path d="${g}" stroke-width="1.300" opacity=".55"/>` : ''}${txt(20 + w / 2, 16, la)}${txt(28 + w, 30 + h / 2, lb, 'start')}`);
}
function rightTri(a, b, la, lb, lc, A) {   // катеты: a вертикальный, b горизонтальный
  const k = Math.min(170 / b, 110 / a), w = b * k, h = a * k, x = 46, y = 12;
  return svg(w + 100, h + 44, `<path d="M${x} ${y}V${y + h}H${x + w}Z" fill="#c9f1e6"/><path d="M${x} ${y + h - 13}H${x + 13}V${y + h}" stroke-width="2"/>${txt(x - 8, y + h / 2 + 6, la, 'end')}${txt(x + w / 2, y + h + 22, lb)}${txt(x + w / 2 + 12, y + h / 2 - 6, lc, 'start')}${A ? txt(x + w + 8, y + h + 5, 'A', 'start') : ''}`);
}
function angTri(A, B, la, lb, lc, ext) {   // углы при основании A (слева) и B (справа), чертёж в масштабе
  const r = Math.PI / 180, tA = Math.tan(A * r), tB = Math.tan(B * r);
  let px = tB / (tA + tB), py = px * tA;   // основание равно 1
  if (A === 90) { px = 0; py = tB; } if (B === 90) { px = 1; py = tA; }
  const lo = Math.min(0, px), hi = Math.max(1, px), k = Math.min(200 / (hi - lo), 115 / py), x = v => 34 + (v - lo) * k, y = 22 + py * k;
  const ctr = (0 + 1 + px) / 3, put = (vx, vy, s) => { const cx = x(ctr), cy = 22 + py * k * 2 / 3, d = Math.hypot(cx - vx, cy - vy), q = Math.min(.48, 34 / d); return txt((vx + (cx - vx) * q).toFixed(1), (vy + (cy - vy) * q + 6).toFixed(1), s); };
  return svg((hi - lo) * k + (ext ? 120 : 68), y + 14, `<path d="M${x(0)} ${y}H${x(1)}L${x(px)} 22Z" fill="#c9f1e6"/>${ext ? `<path d="M${x(1)} ${y}H${x(1) + 74}"/>${txt(x(1) + 40, y - 10, ext)}` : ''}${la ? put(x(0), y, la) : ''}${lb ? put(x(1), y, lb) : ''}${lc ? put(x(px), 22, lc) : ''}`);
}
function area(kind, a, h, b) {
  const p = { tri: `M20 116L70 20L200 116Z`, par: `M20 116L60 20H220L180 116Z`, tra: `M20 116L60 20H150L220 116Z` }[kind], hx = kind === 'tri' ? 70 : 60;
  return svg(kind === 'tri' ? 220 : 240, 142, `<path d="${p}" fill="#c9f1e6"/><path d="M${hx} 20V116" stroke-dasharray="6 7" stroke="#e2436d"/><path d="M${hx} 104H${hx + 12}V116" stroke-width="2" stroke="#e2436d"/>${txt(hx + 9, 78, h, 'start')}${txt(kind === 'par' ? 100 : 118, 137, a)}${b ? txt(105, 14, b) : ''}`);
}
function graph(f, dot) {   // клетка 16, поле от −5 до 5
  let g = '', d = '', pen = false;
  for (let i = -5; i <= 5; i++) g += `M${90 + i * 16} 10V170M10 ${90 + i * 16}H170`;
  for (let x = -5; x <= 5.001; x += .1) { const y = f(x); if (y >= -5.05 && y <= 5.05) { d += `${pen ? 'L' : 'M'}${(90 + x * 16).toFixed(1)} ${(90 - y * 16).toFixed(1)}`; pen = true; } else pen = false; }
  return svg(180, 180, `<path d="${g}" stroke-width="1" opacity=".25"/><path d="M10 90H170M90 170V10M164 86L170 90L164 94M86 16L90 10L94 16" stroke-width="2"/><path d="${d}" stroke="#e2436d" stroke-width="4"/>${dot ? `<circle cx="${90 + dot[0] * 16}" cy="${90 - dot[1] * 16}" r="5" fill="#e2436d" stroke="none"/>` : ''}<g class="sm">${txt(100, 106, 1)}${txt(82, 79, 1, 'end')}${txt(166, 106, 'x')}${txt(104, 20, 'y')}</g><path d="M106 87V93M87 74H93" stroke-width="2"/>`);
}
function pie(n, d) {
  let s = '';
  for (let i = 0; i < d; i++) { const a = i / d * 2 * Math.PI, b = (i + 1) / d * 2 * Math.PI, p = t => `${(60 + 54 * Math.sin(t)).toFixed(1)} ${(60 - 54 * Math.cos(t)).toFixed(1)}`; s += `<path d="M60 60L${p(a)}A54 54 0 ${d < 2 ? 1 : 0} 1 ${p(b)}Z" fill="${i < n ? '#ff9420' : '#fff'}"/>`; }
  return svg(120, 120, s);
}

/* ---------- Значки ---------- */
const ICON = {
  back: '<path d="M15 4L7 12L15 20"/>', next: '<path d="M9 4L17 12L9 20"/>',
  sound: '<path d="M4 9V15H8L13 19V5L8 9Z" fill="currentColor"/><path d="M16.500 9Q18.500 12 16.500 15M19 6.500Q23 12 19 17.500"/>', mute: '<path d="M4 9V15H8L13 19V5L8 9Z" fill="currentColor"/><path d="M17 9.500L22 14.500M22 9.500L17 14.500"/>',
  voice: '<path d="M4 5H20V16H12L7 20V16H4Z"/><path d="M8 9H16M8 12.500H13"/>', novoice: '<path d="M4 5H20V16H12L7 20V16H4Z"/><path d="M3 3L21 21"/>',
  hat: '<path d="M3 17H21M6 17C6 8 18 8 18 17" /><path d="M6 14H18"/>', del: '<path d="M9 5H21V19H9L3 12Z"/><path d="M12 9.500L17 14.500M17 9.500L12 14.500"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor"/><path d="M8 11V8A4 4 0 0 1 16 8V11"/>'
};
const icon = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const pearl = '<svg class="pearl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#f3e6ff"/><path d="M2.500 15A10.500 10.500 0 0 0 22 14A13 13 0 0 1 2.500 15Z" fill="#c9a9e8"/><circle cx="8.500" cy="8" r="3" fill="#fff"/></svg>';
const starSvg = on => `<svg class="star ${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500L14.900 8.800L21.700 9.600L16.600 14.200L18 21L12 17.600L6 21L7.400 14.200L2.300 9.600L9.100 8.800Z" stroke-width="2" stroke-linejoin="round"/></svg>`;
const MODEICON = {   // во что играем на остановке
  bubbles: '<circle cx="28" cy="36" r="18" fill="#bff3f7" stroke="#fff" stroke-width="3"/><path d="M17 31Q20 23 28 22" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="48" cy="18" r="9" fill="#bff3f7" stroke="#fff" stroke-width="3"/>',
  feed: mand(32, 37, 19),
  lily: '<path d="M32 36L52 22A24 16 0 1 1 40 20Z" fill="#46ad55"/><path d="M32 36L14 42M32 36L30 51M32 36L48 44" stroke="#2c7f3b" stroke-width="2.500" stroke-linecap="round"/>' + flower(26, 28, '#ff8fb0'),
  chest: '<path d="M10 32C10 16 54 16 54 32Z" fill="#a8662a"/><rect x="10" y="32" width="44" height="20" rx="3" fill="#8a4f1b"/><path d="M10 32H54M20 21V52M44 21V52" stroke="#ffc52e" stroke-width="4"/><rect x="27" y="28" width="10" height="12" rx="2" fill="#ffc52e"/>',
  story: '<path d="M8 12H56V44H30L18 56V44H8Z" fill="#fff" stroke="#7b57d1" stroke-width="4" stroke-linejoin="round"/><circle cx="22" cy="24" r="3.500" fill="#7b57d1"/><circle cx="42" cy="24" r="3.500" fill="#7b57d1"/><path d="M20 31Q32 42 44 31" stroke="#7b57d1" stroke-width="4" fill="none" stroke-linecap="round"/>',
  party: '<path d="M32 6L39 23L57 25L43 37L47 55L32 45L17 55L21 37L7 25L25 23Z" fill="#ffc52e" stroke="#e39a0c" stroke-width="3" stroke-linejoin="round"/>'
};
const modeIcon = m => `<svg viewBox="0 0 64 64" aria-hidden="true">${MODEICON[m]}</svg>`;

/* ---------- Фоны ---------- */
const weed = (x, h, c) => `<path class="weed" d="M${x} 620C${x - 26} ${620 - h * .35} ${x + 26} ${620 - h * .65} ${x} ${620 - h}C${x + 42} ${620 - h * .6} ${x + 4} ${620 - h * .3} ${x + 24} 620Z" fill="${c}"/>`;
const reed = (x, y, h) => `<path d="M${x} ${y}Q${x + 6} ${y - h / 2} ${x + 2} ${y - h}" stroke="#3a8a44" stroke-width="5" fill="none"/><rect x="${x - 4}" y="${y - h - 26}" width="12" height="34" rx="6" fill="#8a5426"/>`;
const tree = (x, y, s, fruit) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0C-4-40-8-70-6-96H8C8-70 6-40 14 0Z" fill="#8a5a30"/><circle cy="-130" r="58" fill="#3d9a52"/><circle cx="-44" cy="-104" r="38" fill="#3d9a52"/><circle cx="44" cy="-104" r="40" fill="#348747"/><circle cx="-16" cy="-146" r="34" fill="#58b566"/>${fruit ? [[-46, -100], [-14, -128], [26, -146], [46, -98], [6, -92], [-24, -164]].map(p => mand(p[0], p[1], 10)).join('') : ''}</g>`;
/* Украшения на берегах реки для карты */
const DECOR = [
  tree(50, 96, .5, 1), `<g>${reed(38, 96, 34)}${reed(56, 98, 48)}${reed(72, 96, 26)}</g>`,
  `<g><path d="M16 92C16 66 40 60 52 70C66 58 86 72 86 92Z" fill="#b9c4bd"/><path d="M16 92C30 84 60 90 86 82V92Z" fill="#8f9d95"/>${flower(24, 84, '#ff8fb0')}${flower(80, 88, '#fff')}</g>`,
  tree(50, 96, .5), `<g><path d="M30 96V74M50 98V66M70 96V76" stroke="#3a8a44" stroke-width="4"/>${flower(30, 70, '#fff')}${flower(50, 62, '#ff8fb0')}${flower(70, 72, '#ffb35c')}</g>`
].map(s => `<svg class="deco" viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`);
const bg = s => `<svg class="bg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
const grad = (id, a, b) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const SCENE = {
  home: () => bg(`<defs>${grad('h1', '#7fdcdc', '#fff0c2')}</defs><rect width="1000" height="600" fill="url(#h1)"/><circle cx="730" cy="250" r="86" fill="#fff8dc"/><g fill="#fff" opacity=".8"><path d="M120 150Q130 120 165 126Q185 96 220 120Q258 114 262 150Z"/><path d="M800 110Q812 84 842 92Q866 70 892 92Q922 90 924 112Z"/></g><path d="M0 410C120 300 220 320 330 380C450 280 560 300 660 372C780 290 900 310 1000 380V600H0Z" fill="#8fd6bd"/><path d="M0 460C140 380 260 410 380 440C540 390 700 400 1000 440V600H0Z" fill="#5cba93"/>${tree(90, 500, .9)}${tree(910, 500, 1.1, 1)}${tree(215, 480, .55)}${tree(800, 476, .5)}<path d="M0 490C300 470 700 474 1000 492V600H0Z" fill="#3fa57e"/>${reed(300, 510, 60)}${reed(322, 512, 90)}${reed(700, 510, 80)}${reed(676, 512, 50)}`),
  map: () => bg(`<defs>${grad('m1', '#a5dd84', '#6cc27c')}</defs><rect width="1000" height="600" fill="url(#m1)"/><path d="M0 120C200 60 380 140 560 90C760 40 880 110 1000 70V0H0Z" fill="#bce895"/><path d="M0 470C240 400 420 520 640 460C800 420 900 470 1000 440V600H0Z" fill="#57b070"/>`),
  bubbles: () => bg(`<defs>${grad('b1', '#23b3bd', '#075568')}</defs><rect width="1000" height="600" fill="url(#b1)"/><g fill="#d9ffff" opacity=".12"><path d="M200 0H290L150 600H0Z"/><path d="M430 0H500L460 600H330Z"/><path d="M700 0H820L960 600H800Z"/></g><path d="M0 520C160 440 260 470 360 520C520 450 700 470 1000 500V600H0Z" fill="#0b6b7c"/>${weed(60, 230, '#1c9a73')}${weed(110, 150, '#23b184')}${weed(900, 260, '#1c9a73')}${weed(850, 170, '#23b184')}${weed(955, 130, '#23b184')}<path d="M0 560C200 530 420 572 620 548C780 530 900 560 1000 546V600H0Z" fill="#e9c987"/><path d="M0 584C240 566 480 596 1000 576V600H0Z" fill="#d3ab63"/><g fill="#ff7d6b"><path d="M700 562C690 520 672 512 676 494C690 498 696 510 702 522C704 500 700 482 712 470C724 484 718 506 718 524C726 512 734 504 746 504C746 524 726 534 722 562Z"/></g>`),
  lily: () => bg(`<defs>${grad('l1', '#8fe0e0', '#fff0c2')}${grad('l2', '#23b3bd', '#08798a')}</defs><rect width="1000" height="600" fill="url(#l1)"/><path d="M0 190C160 110 260 130 360 180C520 100 700 110 1000 170V400H0Z" fill="#8fd6bd"/><path d="M0 226C200 180 400 206 600 196C760 186 900 200 1000 220V400H0Z" fill="#4fb28a"/>${tree(70, 250, .6)}${tree(930, 246, .7, 1)}<path d="M0 244C300 232 700 236 1000 244V600H0Z" fill="url(#l2)"/><g stroke="#c8f7f4" stroke-width="5" stroke-linecap="round" opacity=".45"><path d="M120 300H200M420 280H470M760 310H860M60 470H160M880 480H950M480 540H600"/></g>`),
  feed: () => bg(`<defs>${grad('f1', '#8fe0e0', '#fff0c2')}</defs><rect width="1000" height="600" fill="url(#f1)"/><path d="M0 330C160 230 300 260 420 320C580 230 780 240 1000 310V600H0Z" fill="#9bdc9a"/><path d="M0 400C220 340 460 380 640 360C800 342 900 360 1000 380V600H0Z" fill="#6cc27c"/>${tree(120, 460, 1.5, 1)}${tree(900, 430, 1.1, 1)}<path d="M0 450C300 420 700 440 1000 430V600H0Z" fill="#4fae66"/><path d="M0 560C300 540 700 556 1000 546V600H0Z" fill="#3b9553"/>`),
  chest: () => bg(`<defs>${grad('c1', '#1a5f86', '#0c2b4c')}</defs><rect width="1000" height="600" fill="url(#c1)"/><path d="M0 0H1000V130C940 210 900 90 830 150C780 200 740 70 660 110C600 150 560 60 480 90C400 130 360 60 290 120C230 170 170 80 110 150C70 200 30 150 0 210Z" fill="#0a2340"/><path d="M0 200C60 300 30 420 90 600H0ZM1000 200C940 300 970 420 910 600H1000Z" fill="#0a2340"/><g><path d="M140 560L160 470L186 560Z" fill="#6fe3e6"/><path d="M172 566L200 500L222 566Z" fill="#3cb7c9"/><path d="M820 560L846 460L872 560Z" fill="#ff9fc0"/><path d="M860 566L884 505L906 566Z" fill="#e2709a"/></g><path d="M0 556C240 530 460 566 1000 544V600H0Z" fill="#35587c"/>`)
};
SCENE.shop = SCENE.feed; SCENE.end = SCENE.home;

const basket = '<svg class="basket" viewBox="0 0 200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M8 14H192L172 84Q100 92 28 84Z" fill="#c98a45"/><path d="M16 34H186M22 54H180M27 72H174M50 14L58 86M100 14V88M150 14L142 86" stroke="#a5692b" stroke-width="4"/><rect x="2" y="4" width="196" height="15" rx="7" fill="#e0a862"/></svg>';
const chestSvg = '<svg class="box" viewBox="0 0 220 120" aria-hidden="true"><g class="lid"><path d="M14 62C14 8 206 8 206 62Z" fill="#b8712f"/><path d="M14 62C14 40 206 40 206 62Z" fill="#9a581f"/><path d="M52 27V62M168 27V62" stroke="#ffc52e" stroke-width="12"/></g><rect x="14" y="60" width="192" height="56" rx="6" fill="#8a4f1b"/><path d="M14 88H206" stroke="#6e3c12" stroke-width="4"/><path d="M52 60V116M168 60V116" stroke="#ffc52e" stroke-width="12"/><rect x="14" y="56" width="192" height="10" fill="#e39a0c"/><rect x="92" y="50" width="36" height="34" rx="6" fill="#ffc52e"/><circle cx="110" cy="64" r="5" fill="#6e3c12"/><path d="M110 66V75" stroke="#6e3c12" stroke-width="5" stroke-linecap="round"/></svg>';
