// Gezeichnete Symbole im Anime-Stil: Tuschekontur, harte Schatten, Pinselkreis.
(() => {
const INK = '#1b0f0a';
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const S = (d, f, x = '') => P(d, f, `stroke="none" ${x}`);
const L = (d, c, w, x = '') => P(d, 'none', `stroke="${c}" stroke-width="${w}" ${x}`);
const E = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const G = (t, body) => `<g transform="${t}">${body}</g>`;
const T = (x, y, s, text, c = INK) => `<text x="${x}" y="${y}" font-size="${s}" font-family="'Yu Mincho','MS Mincho',serif" font-weight="900" text-anchor="middle" fill="${c}" stroke="none">${text}</text>`;
const ingot = (top, front, side) => P('M0 16L40 0L68 10L28 28Z', top) + P('M0 16L28 28L26 46L-5 31Z', front) + P('M28 28L68 10L72 28L26 46Z', side)
  + S('M52 21L68 14L70 26L48 36Z', '#000', 'opacity=".22"') + L('M10 16L38 5', '#fff', 3) + L('M46 7L51 9', '#fff', 3);
// Ingot with its kanji stamped into the front face.
const bar = (top, front, side, kanji, mark = INK) => ingot(top, front, side) + G('translate(12 35.5) skewY(23)', T(0, 0, 15, kanji, mark));
const star = (x, y, r) => S(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, '#fff');
const rock = (base, dark, light) => P('M12 66L20 40L40 24L68 25L87 46L85 70L64 85L29 83Z', base) + S('M68 25L87 46L85 70L64 85L56 58Z', dark)
  + S('M21 40L40 24L68 25L56 42L35 48Z', light) + L('M56 58V42L68 25M35 48L56 42', INK, 1.5);
const ring = E(0, -31, 6, 6, 'none', 'stroke-width="5"') + E(0, -31, 6, 6, 'none', 'stroke="#aab4c0" stroke-width="2"');
const kunai = ring + P('M-4-25H4V-9H-4Z', '#c4202e') + L('M-4-21L4-18M-4-15L4-12', INK, 1.5) + P('M0 16L-9-2L0-11L9-2Z', '#aab4c0') + S('M0 15V-10L8-2Z', '#5d6877');
const nugget = P('M-10 2L-6-8L4-10L11-2L7 8L-5 9Z', '#ffd23f') + S('M11-2L7 8L-5 9L1 1Z', '#c8860f') + L('M-5-4L1-7', '#fff', 2.5);
const puff = P('M-16 6C-24 2-18-10-9-8C-8-18 8-18 9-8C20-10 24 4 14 7C10 14-4 12-6 8C-9 12-15 11-16 6Z', '#f1ece0');
const art = {
 'Chakra-Metall': ['#2fd0ff', S('M-9 36C-18 18-4 14-3-4C6 8 12 2 17-17C24-2 32-4 39-19C43-3 52-4 58-14C60 0 70 2 77-7C74 10 88 18 76 36C62 50 12 52-9 36Z', '#35b8ff', 'opacity=".7"')
   + S('M0 30C-4 16 8 14 10 4C16 12 24 8 27-4C31 6 40 4 45-6C48 6 58 6 63 0C63 12 74 18 68 30C54 46 16 46 0 30Z', '#b9f1ff', 'opacity=".75"')
   + bar('#cdf4ff', '#3f86d0', '#234a92', '気', '#eaffff') + L('M14 17L25 14L32 19L45 11L56 12', '#fff', 1.8) + star(66, -4, 6) + star(2, 6, 4)],
 'Eisenbarren': ['#9fb4c8', bar('#cfd7de', '#8d98a4', '#5d6772', '鉄')],
 'Goldbarren': ['#ffb11f', ['translate(41 43)', 'translate(10 50)'].map((t) => G(`${t} scale(.7)`, ingot('#ffe566', '#e6a51c', '#a8690c'))).join('') + G('translate(20 24) scale(.7)', bar('#ffe566', '#e6a51c', '#a8690c', '金')) + star(77, 30, 6)],
 'Titanbarren': ['#57c8ff', bar('#e3f1ff', '#8fb6d6', '#4f7397', '鈦') + star(62, 2, 5)],
 'Eisenerz': ['#e8742a', rock('#74675f', '#4a403a', '#a29389') + S('M22 62l12-8 8 6-6 10-10 1zM60 68l10-7 8 5-9 10zM40 33l9-3 3 7-9 3z', '#dd7430') + G('translate(65 35) rotate(40)', kunai)],
 'Titanerz': ['#57c8ff', rock('#6d7f97', '#43526a', '#9db0c6') + P('M38 44L34 18L43 7L51 20L49 44Z', '#c8efff') + S('M43 8L50 20L48 43H43Z', '#63acd8')
   + P('M52 48L62 22L74 17L73 31L63 52Z', '#c8efff') + S('M74 18L73 31L63 51L63 34Z', '#63acd8') + P('M28 58L17 36L27 30L40 52Z', '#c8efff') + L('M39 19L41 32M22 37L27 46', '#fff', 2.5)],
 'Goldnugget': ['#ffb11f', P('M22 57L26 34L42 21L63 18L79 32L83 54L72 72L50 79L31 72Z', '#ffd23f') + S('M26 34L42 21L63 18L55 37L40 44Z', '#fff1a6') + S('M63 18L79 32L83 54L64 52L55 37Z', '#f0ae1c')
   + S('M83 54L72 72L50 79L52 61L64 52Z', '#b9750a') + S('M26 34L40 44L52 61L50 79L31 72L22 57Z', '#e59f14') + L('M26 34L40 44L55 37L63 18M40 44L52 61L64 52L83 54M55 37L64 52M52 61L50 79', INK, 1.4)
   + G('translate(22 75) rotate(-10) scale(1.15)', nugget) + G('translate(78 76) rotate(20) scale(1.05)', nugget) + star(37, 30, 8) + star(78, 20, 6) + star(70, 62, 4)],
 'Kupferbarren': ['#ff7a3c', bar('#ffb98c', '#cc6c3c', '#8c3e1e', '銅', '#ffe3cf') + S('M46 9l8-2 5 5-9 2zM60 30l6-3 2 7-6 3z', '#4fc4a0') + star(16, 10, 5)],
};
Object.assign(art, {
 'Kohle': ['#ff4a1f', P('M50 3C38 19 44 28 34 36C30 31 30 23 30 23C16 40 16 62 34 76H68C86 62 84 42 71 27C71 35 66 40 62 40C68 24 60 14 50 3Z', '#f5581c') + S('M52 24C44 36 48 42 40 50C34 46 34 44 34 44C28 58 34 70 44 74H62C76 62 70 50 66 44C64 50 60 52 56 52C60 40 58 32 52 24Z', '#ffc53d')
   + P('M31 56L45 40L63 45L64 63L46 70Z', '#3a343c') + P('M10 72L23 54L44 56L51 75L36 87L17 85Z', '#2b272b') + P('M47 68L62 53L83 57L90 76L73 89L53 84Z', '#2b272b')
   + S('M23 54L44 56L33 66ZM62 53L83 57L68 66ZM45 40L63 45L49 52Z', '#6b6270') + L('M22 76l9-6 7 5M60 76l9-4 6 8M42 55l7 6 7-3', '#ff7a1a', 3)],
 'Steinsalz': ['#ff9fb0', P('M6 66H94C90 83 72 90 50 90S10 83 6 66Z', '#7a3f22') + E(50, 66, 44, 8, '#b0643a')
   + P('M20 68V43L29 32L40 41V68Z', '#f6c4b8') + P('M58 68V40L69 31L79 43V68Z', '#f6c4b8') + P('M37 70V23L49 9L63 23V70Z', '#ffe1d8')
   + S('M50 11L62 23V69H50ZM30 34L39 42V67H30ZM69 33L78 43V67H69Z', '#dc958a') + L('M42 27V56M25 45V60', '#fff', 3) + T(50, 86, 14, '塩', '#f6e7bd')],
 'Harz': ['#ff9a1f', P('M50 6C42 25 21 43 21 63a29 29 0 0 0 58 0C79 43 58 25 50 6Z', '#f39a14') + S('M62 30C72 43 79 52 79 63C79 80 66 92 50 92C66 84 72 74 70 60C69 48 66 40 62 30Z', '#b85c06')
   + L('M51 61C49 57 43 59 45 64C47 70 59 69 60 60C61 50 47 46 39 54C31 63 36 77 51 77C60 77 66 72 68 65M39 54L27 50L33 61L28 72L40 70', '#6b2c04', 3.5) + L('M42 30C34 42 29 49 29 59', '#fff6cf', 5)],
 'Holz': ['#63b545', G('rotate(-22 50 56)', P('M24 36H74V76H24Z', '#8a5228') + S('M24 63H74V76H24Z', '#5d3416') + E(74, 56, 8, 20, '#6b3b1b') + L('M40 44h20M48 56h22M38 68h14', INK, 2)
     + E(25, 56, 11, 20, '#e8b87c') + L('M25 56c-2-3 3-5 4-1s-2 11-6 8-4-14 2-16 9 5 7 16', '#8a5228', 2.2))
   + L('M52 34V24', INK, 7) + L('M52 34V24', '#8a5228', 3) + P('M52 25C53 11 66 8 76 10C74 23 63 30 52 25Z', '#6cc04a') + L('M53 24L70 14', '#2c6a2a', 1.8)
   + G('translate(24 82)', puff) + G('translate(79 77) scale(.8)', puff)],
 'Fell': ['#d08a45', P('M44 70C34 80 37 90 50 98C63 90 66 80 56 70Z', '#c57a36') + S('M42 88L50 98L58 88L54 90L50 84L46 90Z', '#fff3df')
   + P('M37 7L44 16H56L63 7L65 23L72 29L89 17L95 28L79 41L81 48L75 52L80 58L76 64L93 76L86 87L68 74L60 77L50 72L40 77L32 74L14 87L7 76L24 64L20 58L25 52L19 48L21 41L5 28L11 17L28 29L35 23Z', '#c57a36')
   + S('M50 24L56 30L63 31L60 40L67 46L60 52L63 61L54 61L50 70L46 61L37 61L40 52L33 46L40 40L37 31L44 30Z', '#f0cf9c')
   + L('M15 24l9 6M85 24l-9 6M16 77l9-6M84 77l-9-6M28 40l5 4M72 40l-5 4M29 58l6-2M71 58l-6-2M50 36v8M44 49l3 5M56 49l-3 5', '#7a4218', 2.8)],
 'Fleisch': ['#ff5436', L('M20 82L80 22', INK, 15) + E(14, 80, 8, 8, '#fff3df') + E(22, 88, 8, 8, '#fff3df') + E(78, 16, 8, 8, '#fff3df') + E(86, 24, 8, 8, '#fff3df') + L('M19 83L81 21', '#fff3df', 9)
   + G('rotate(-45 50 52)', E(50, 52, 31, 23, '#c0572c') + S('M20 56C26 80 74 80 80 56C68 70 32 70 20 56Z', '#83311a') + L('M37 36l-6 15M52 33l-7 19M67 37l-6 15', '#5a1f0d', 4.5) + L('M28 43Q34 33 47 32', '#ffc09a', 4))],
});
const roll = 'M' + Array.from({ length: 12 }, (_, i) => `${(66 + 21 * Math.cos(i * Math.PI / 6)).toFixed(1)} ${(69 + 21 * Math.sin(i * Math.PI / 6)).toFixed(1)}`).join('A6 6 0 0 1 ') + 'A6 6 0 0 1 87 69Z';
const spikes = [[30, 30], [50, 18], [70, 30]].map(([x, y]) => [0, 1, 2, 3, 4].map((n) => E(x + (n % 2 ? 5 : -5), y + n * 6, 6, 5, n % 2 ? '#8a5fd0' : '#b794f0')).join('') + E(x, y - 5, 5, 6, '#b794f0')).join('');
Object.assign(art, {
 'Exemplare': ['#4fd6a0', P('M31 10H69V24H31Z', '#8a5a30') + P('M33 24H67V30C79 36 80 44 80 52V79Q80 91 68 91H32Q20 91 20 79V52C20 44 21 36 33 30Z', '#cdf3e8')
   + S('M22 48Q36 42 50 48T78 48V79Q78 89 68 89H32Q22 89 22 79Z', '#55c493') + L('M59 83V56M59 74L49 66M59 68L69 59', '#1f5220', 4)
   + P('M59 57C50 54 50 44 52 42C60 44 63 50 59 57ZM49 67C40 68 36 62 36 59C43 56 49 60 49 67ZM69 60C68 51 73 47 76 47C78 54 75 59 69 60Z', '#7fd052')
   + P('M27 17H47L46 52H28Z', '#f6e7bd') + T(37, 41, 16, '封', '#b3121f') + L('M73 62V77', '#fff', 4)],
 'Lachs': ['#2f9be8', G('rotate(-22 50 44)', P('M74 45L93 27L88 46L94 63L74 51Z', '#5d7f8e') + P('M44 30L56 15L63 31Z', '#5d7f8e') + P('M6 47C21 22 58 22 79 45V50C60 72 23 70 6 47Z', '#f48c72')
     + S('M8 46C24 23 58 22 78 44C56 38 30 38 8 46Z', '#46677a') + E(21, 44, 5, 5, '#fff') + E(20, 44, 2.5, 2.5, INK) + L('M32 39Q41 49 32 60', '#a8432f', 2.5) + L('M40 61Q53 63 64 57', '#ffd6c8', 3.5))
   + P('M4 76C13 62 30 63 33 74C38 63 54 62 59 74C65 61 90 62 96 80Q50 100 4 76Z', '#2f7fd0') + L('M10 77C16 69 25 69 28 76M39 76C44 69 52 69 55 76M66 76C73 68 85 70 90 79', '#e6f7ff', 3)],
 'Lavendel': ['#b36bff', L('M32 40L48 72M50 30V72M68 40L52 72', '#4d8038', 4.5) + spikes + P('M22 54L50 66L78 54L59 95H41Z', '#f1dfb3') + S('M50 66L78 54L59 95H50Z', '#cfb47c')
   + L('M34 75Q50 83 66 75', INK, 8) + L('M34 75Q50 83 66 75', '#c4202e', 4.5) + P('M50 79L39 73V85ZM50 79L61 73V85Z', '#c4202e')],
 'Bambussprosse': ['#8fd04a', P('M67 6H80V94H67Z', '#6fae3f') + L('M66 30H81M66 62H81', INK, 4) + P('M80 30C92 20 98 24 98 24C94 34 88 36 80 30ZM67 62C57 50 50 52 50 52C54 62 60 66 67 62Z', '#8fd04a')
   + P('M38 9C60 33 71 61 65 91H14C8 62 18 34 38 9Z', '#e0c474') + P('M14 91C10 67 22 50 46 39C40 61 37 76 39 91Z', '#9c7a36') + P('M65 91C67 72 57 57 27 46C36 63 36 78 33 91Z', '#bd9944')
   + P('M38 9Q48 18 52 28Q43 21 34 20Z', '#6fae3f') + L('M20 82Q22 68 33 56M55 83Q53 74 45 66', '#f6e3a4', 2.5)],
 'Nori-Algen': ['#37b07a', P('M8 36L58 14L80 62L30 86Z', '#17301f') + P('M17 27L69 12L86 64L35 80Z', '#2c5c3d') + L('M30 36l28-8M34 48l20-6M38 60l12-4', '#63a070', 3)
   + P(roll, '#fff8ee') + L('M66 69c0-4 6-4 6 1c0 7-12 7-12-2c0-11 18-11 18 2c0 7-6 11-12 11', '#e4498c', 3.8)],
 'Wildhonig': ['#ffc21f', P('M24 31H64C77 41 82 53 80 68Q77 90 61 90H27Q11 90 8 68C6 53 11 41 24 31Z', '#eb9d15') + S('M64 31C77 41 82 53 80 68Q77 90 61 90H52C72 84 74 66 70 52Q68 40 58 32Z', '#b56a06')
   + P('M21 22H67V33H21Z', '#8a5228') + P('M24 33H64V39C60 39 60 49 56 49S53 41 48 41S45 45 40 45S37 39 24 40Z', '#ffd04a') + E(44, 65, 19, 19, '#f6e7bd') + T(44, 73, 23, '蜜', '#7a3b08') + L('M17 54Q14 64 18 75', '#fff2b0', 4)
   + E(76, 14, 7, 9, '#e8f7ff') + E(87, 17, 6, 8, '#e8f7ff') + E(82, 28, 12, 9, '#ffd23f') + L('M80 20V36M86 21V35', INK, 3.5) + E(73, 27, 2, 2.5, INK)],
 // Ersatzbild für eigene Gegenstände ohne Symbol
 'Schriftrolle': ['#ff9a3c', P('M20 29H80V73H20Z', '#f6e7bd') + S('M20 62H80V73H20Z', '#d8c08a') + P('M9 21H22V81H9ZM78 21H91V81H78Z', '#96302a') + P('M11 13H20V21H11ZM80 13H89V21H80ZM11 81H20V89H11ZM80 81H89V89H80Z', '#c99a3b') + T(50, 62, 32, '封', '#b3121f')],
});

// Pinselkreis hinter jedem Symbol, Mittelpunkt 50/50
const enso = (c) => `<g opacity=".6" stroke-linecap="round">${L('M81 19A44 44 0 1 0 92.5 61.4', c, 7)}${L('M92.5 61.4A44 44 0 0 0 94 48', c, 3)}${E(88, 83, 3, 3, c)}${E(93, 74, 1.5, 1.5, c)}</g>`;
// Jedes Motiv wird vermessen und mittig in den Kreis eingepasst.
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
probe.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
document.body.append(probe);
for (const entry of Object.values(art)) {
  probe.innerHTML = `<g>${entry[1]}</g>`;
  const { x, y, width, height } = probe.firstChild.getBBox();
  const s = Math.min(78 / Math.max(width, height), 96 / Math.hypot(width, height));
  entry[1] = G(`translate(50 50) scale(${s.toFixed(3)}) translate(${-(x + width / 2)} ${-(y + height / 2)})`, entry[1]);
}
probe.remove();
window.art = art;
window.artUrl = (name) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">${enso(art[name][0])}<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${art[name][1]}</g></svg>`);
})();
