// Alle Zeichnungen der App als SVG: Handzeichen, Flaggen, Taucher, Unterwasserszene.
const BILD = (() => {
  const D = 'var(--strich)', H = 'var(--haut)';
  // Finger oder Arm: dicke runde Linie mit Kontur
  const l = (d, w = 20, c = H) => `<path d="${d}" fill="none" stroke="${D}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const box = (x, y, w, h, r = 20) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${H}" stroke="${D}" stroke-width="3"/>`;
  const faust = box(66, 88, 72, 76, 24) + [100, 117, 134, 151].map(y => l(`M96 ${y}H130`, 13)).join('') + l('M84 106C80 92 82 70 84 48', 20) + `<path d="M73 104C72 122 76 138 90 146" fill="none" stroke="${H}" stroke-width="16" stroke-linecap="round"/>`;
  const aermel = 'var(--anzug)';
  const flach = l('M101 160V192', 40, aermel) + l('M76 100V52', 17) + l('M94 98V38', 17) + l('M112 98V42', 17) + l('M130 102V58', 17) + l('M72 142C58 132 50 118 46 102', 18) + box(66, 92, 74, 78, 24) + `<path d="M76 88V104M94 88V104M112 88V104M130 90V104" stroke="${H}" stroke-width="17"/><path d="M70 132L80 146" stroke="${H}" stroke-width="16"/>`;
  const pfeil = d => `<path d="${d}" fill="none" stroke="var(--gelb-t)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const kopf = `<path d="M30 200C30 150 56 132 100 132S170 150 170 200Z" fill="${aermel}" stroke="${D}" stroke-width="3"/>
    <path d="M62 142C66 160 66 180 64 200M138 142C134 160 134 180 136 200" fill="none" stroke="var(--gelb)" stroke-width="12"/>
    <rect x="86" y="108" width="28" height="32" rx="10" fill="${H}" stroke="${D}" stroke-width="3"/>
    <ellipse cx="100" cy="78" rx="36" ry="42" fill="${H}" stroke="${D}" stroke-width="3"/>
    <path d="M64 74C62 44 78 32 100 32S138 44 136 74C128 58 116 54 100 54S72 58 64 74Z" fill="${aermel}" stroke="${D}" stroke-width="3"/>
    <rect x="68" y="60" width="64" height="30" rx="12" fill="#7fe0e6" stroke="${D}" stroke-width="6"/><path d="M94 88L100 78L106 88" fill="${H}" stroke="${D}" stroke-width="4"/><path d="M78 68L88 66" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  const regler = `<circle cx="100" cy="104" r="13" fill="${D}"/><circle cx="100" cy="104" r="6" fill="var(--gelb)"/>`;
  const wasser = `<path d="M0 168Q25 156 50 168T100 168T150 168T200 168V200H0Z" fill="var(--see)" opacity=".92"/>`;
  const Z = {
    ok: ['Zwei Finger bilden ein O, drei Finger zeigen nach oben', l('M112 162V192', 38, aermel) + l('M112 104L122 44', 17) + l('M128 108L144 54', 17) + l('M142 118L164 74', 17) + box(84, 98, 68, 72, 26) + `<path d="M113 98L111 114M128 104L125 118M141 114L134 126" stroke="${H}" stroke-width="17"/>` + l('M100 112C92 74 60 62 46 84C36 102 48 124 62 124C76 126 88 134 98 146', 18) + `<path d="M98 112L106 124M96 144L112 146" stroke="${H}" stroke-width="18" stroke-linecap="round"/>`],
    hoch: ['Faust mit Daumen nach oben', l('M138 128H184', 42, aermel) + faust],
    runter: ['Faust mit Daumen nach unten', `<g transform="translate(0 212) scale(1 -1)">${l('M138 128H184', 42, aermel)}${faust}</g>`],
    stopp: ['Aufgestellte flache Hand', flach],
    problem: ['Waagerechte flache Hand, die hin und her wackelt', `<g class="wackel"><g transform="rotate(90 100 100) translate(0 6)">${flach}</g></g>` + pfeil('M34 52Q20 100 34 148M34 52L24 62M34 52L44 62M34 148L24 138M34 148L44 138')],
    wenigluft: ['Taucher mit geballter Faust vor der Brust', kopf + regler + l('M40 192C52 196 74 190 88 178', 24, aermel) + box(84, 154, 38, 34, 13) + `<path d="M96 157V170M105 157V170M114 158V170" stroke="${D}" stroke-width="2.5"/>`],
    keineluft: ['Taucher bewegt die flache Hand quer vor dem Hals', kopf + regler + `<g class="schneid">${l('M186 172C176 150 162 138 146 134', 24, aermel)}${l('M146 132H76', 17)}${l('M132 142L112 150', 13)}</g>` + pfeil('M52 164H150M52 164L62 155M52 164L62 173M150 164L140 155M150 164L140 173')],
    ohr: ['Taucher zeigt mit dem Finger auf sein Ohr', kopf + regler + `<path d="M137 68C150 62 152 90 138 92" fill="${H}" stroke="${D}" stroke-width="3"/>` + l('M166 188C186 160 188 126 178 104', 24, aermel) + l('M170 88L152 80', 12) + box(164, 80, 26, 28, 10)],
    buddy: ['Zwei Hände mit nebeneinander ausgestreckten Zeigefingern', `<g>${l('M28 150H52', 36, aermel)}${box(48, 112, 50, 58, 20)}${l('M88 112V48', 17)}<path d="M88 104V122" stroke="${H}" stroke-width="17"/>${[128, 143, 158].map(y => l(`M74 ${y}H88`, 11)).join('')}</g><g transform="translate(200 0) scale(-1 1)">${l('M28 150H52', 36, aermel)}${box(48, 112, 50, 58, 20)}${l('M88 112V48', 17)}<path d="M88 104V122" stroke="${H}" stroke-width="17"/>${[128, 143, 158].map(y => l(`M74 ${y}H88`, 11)).join('')}</g>`],
    okoben: ['Taucher an der Oberfläche, Arm im Bogen auf dem Kopf', kopf + l('M156 160C190 120 184 50 140 30', 24, aermel) + l('M136 28L112 30', 17) + wasser],
    hilfe: ['Taucher an der Oberfläche winkt mit ausgestrecktem Arm', kopf + `<g class="wink">${l('M156 162L176 60', 24, aermel)}${l('M178 48L180 26', 19)}</g>` + wasser],
    flagge: ['Rote Flagge mit weißem Diagonalstreifen', `<path d="M34 30V186" stroke="${D}" stroke-width="8" stroke-linecap="round"/><path d="M38 38H172V138H38Z" fill="#e5362b"/><path d="M38 38H66L172 118V138H144L38 58Z" fill="#fff"/><path d="M38 38H172V138H38Z" fill="none" stroke="${D}" stroke-width="3"/>`],
    alpha: ['Flagge mit weißer linker und blauer rechter Hälfte und Schwalbenschwanz', `<path d="M34 30V186" stroke="${D}" stroke-width="8" stroke-linecap="round"/><path d="M38 38H104V138H38Z" fill="#fff"/><path d="M104 38H174L146 88L174 138H104Z" fill="#1c5fc4"/><path d="M38 38H174L146 88L174 138H38Z" fill="none" stroke="${D}" stroke-width="3"/>`]
  };
  const zeichen = n => `<svg class="zeichen" viewBox="0 0 200 200" role="img" aria-label="${Z[n][0]}">${Z[n][1]}</svg>`;
  const taucher = `<svg class="taucher" viewBox="0 0 220 120" aria-hidden="true">
    <g class="bein"><path d="M92 72L48 84" stroke="#0b2a38" stroke-width="15" stroke-linecap="round"/><path d="M50 78L4 82Q0 96 8 100L52 92Z" fill="#ffd21f"/><path d="M8 100L52 92L51 86L3 93Z" fill="#dba800"/></g>
    <g class="bein b2"><path d="M94 66L52 62" stroke="#123c4e" stroke-width="15" stroke-linecap="round"/><path d="M54 54L8 44Q2 56 8 64L54 70Z" fill="#ffe05c"/></g>
    <rect x="82" y="28" width="66" height="22" rx="10" fill="#f2f5f4"/><rect x="82" y="40" width="66" height="10" rx="5" fill="#b9c8c9"/><rect x="146" y="34" width="9" height="9" rx="2" fill="#67808a"/>
    <path d="M84 60Q88 44 116 46L150 50Q164 56 158 68Q148 80 118 80Q88 80 84 60Z" fill="#164a5e"/><path d="M96 49L108 48L112 80L98 79ZM132 48L142 49L144 77L134 79Z" fill="#ff5a3c"/>
    <circle cx="172" cy="52" r="17" fill="#e9b48a"/><path d="M156 58C150 34 168 30 178 34C184 36 187 40 188 43L170 44Q164 52 164 66Q158 64 156 58Z" fill="#0b2a38"/>
    <rect x="172" y="41" width="20" height="15" rx="6" fill="#8fe9ee" stroke="#0b2a38" stroke-width="3"/><path d="M184 62L196 60L197 69L186 70Z" fill="#0b2a38"/>
    <path d="M152 38C172 20 206 34 194 62" fill="none" stroke="#0b2a38" stroke-width="4"/>
    <path d="M140 66L164 88L184 84" fill="none" stroke="#123c4e" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="188" cy="83" r="6" fill="#e9b48a"/></svg>`;
  const fisch = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M0 0Q16 -14 36 0Q16 14 0 0ZM4 0L-10 -9V9Z"/><circle cx="28" cy="-2" r="1.8" fill="#06303a"/></g>`;
  const himmel = `<svg class="himmel" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="720" cy="86" r="40" fill="var(--sonne)"/>
    <path d="M520 200Q560 140 610 128Q650 96 700 126Q748 118 780 150Q830 158 860 200Z" fill="var(--insel2)"/>
    <path d="M590 200Q622 160 664 152Q700 128 742 160Q790 168 812 200Z" fill="var(--insel)"/><path d="M742 160Q790 168 812 200H760Q768 178 742 160Z" fill="#000" opacity=".16"/>
    <g transform="translate(440 152)"><path d="M-6 26Q46 36 92 24L112 4Q100 40 82 50H10Q-4 42 -6 26Z" fill="#8a4a26"/><path d="M-6 26Q46 36 92 24L89 31Q44 42 -4 34Z" fill="#ffd21f"/><path d="M14 6H70L74 12H10Z" fill="#ff5a3c"/><path d="M18 12V30M64 12V28" stroke="#5a3019" stroke-width="3"/></g></svg>`;
  const riff = `<svg class="riff" viewBox="0 0 1000 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 110Q160 70 330 104T660 96T1000 84V170H0Z" fill="var(--grund2)"/>
    <path d="M0 138Q200 108 420 134T1000 122V170H0Z" fill="var(--grund)"/>
    <g fill="none" stroke="#ff6f59" stroke-width="13" stroke-linecap="round"><path d="M610 140V84M610 116L584 90M610 106L640 76M584 90V72M640 76V58"/></g>
    <g fill="none" stroke="#ffa24d" stroke-width="10" stroke-linecap="round"><path d="M382 144V104M382 128L362 110M382 120L402 98"/></g>
    <path d="M664 146Q668 98 712 98T760 146Z" fill="#c65b8e"/><path d="M716 98Q758 100 760 146H734Q742 118 716 98Z" fill="#8f3c69"/>
    <path d="M300 146Q306 116 334 116T366 146Z" fill="#e8c14a"/><path d="M338 116Q364 120 366 146H350Q354 130 338 116Z" fill="#b98f22"/>
    <g fill="none" stroke="#0f8f79" stroke-width="7" stroke-linecap="round"><path d="M440 146Q428 118 442 96T436 56M456 146Q468 122 456 104M560 144Q548 124 560 104"/></g></svg>`;
  const fische = `<svg class="fische" viewBox="0 0 300 100" aria-hidden="true">${fisch(20, 30, .9, '#ffd21f')}${fisch(66, 52, .75, '#ffd21f')}${fisch(104, 24, .8, '#ffe98f')}${fisch(150, 60, 1, '#ff8a5c')}</svg>`;
  // Rifftiere, je Thema eines zum Freischalten
  const auge = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 1}" cy="${y}" r="${r * .55}" fill="#06303a"/>`;
  const TIER = {
    physik: ['Kugelfisch', `<path d="M24 50L4 34Q0 50 4 66Z" fill="#d9a21b"/><path d="M36 14l4 12M58 6v12M80 12l-5 12M34 88l5-12M58 95V82M82 87l-6-11M20 30l9 6M20 70l9-6" stroke="#b98316" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="50" r="36" fill="#ffd21f"/><path d="M25 62Q56 74 92 62Q80 86 58 86T25 62Z" fill="#fff3c4"/><path d="M46 46Q36 54 46 64Q56 56 46 46Z" fill="#d9a21b"/>${auge(76, 40, 8)}<ellipse cx="94" cy="54" rx="5" ry="6" fill="#d9772b"/>`],
    koerper: ['Meeres­schildkröte', `<path d="M66 60Q56 90 34 92Q40 72 50 58ZM70 34Q62 10 42 8Q44 26 54 38Z" fill="#3f9d6f"/><path d="M22 54L4 66L24 66Z" fill="#3f9d6f"/><ellipse cx="50" cy="48" rx="34" ry="23" fill="#8a5a2c"/><path d="M36 34L50 28L64 34L66 50L50 58L34 50ZM34 50L22 56M66 50L78 56M36 34L26 32M64 34L74 32M50 58V70" fill="#b57b3f" stroke="#6b421d" stroke-width="2.500"/><path d="M80 40Q104 32 104 48T80 56Z" fill="#5cb985"/>${auge(95, 44, 4)}`],
    deko: ['Blaupunkt­rochen', `<path d="M40 50Q20 52 2 66" fill="none" stroke="#a47a45" stroke-width="5" stroke-linecap="round"/><path d="M36 50Q46 12 74 10Q104 24 106 50Q104 76 74 90Q46 88 36 50Z" fill="#c99a5b"/><path d="M36 50Q46 88 74 90Q104 76 106 50Z" fill="#b3834a"/><g fill="#2f7fe0"><circle cx="62" cy="30" r="5"/><circle cx="82" cy="28" r="4"/><circle cx="54" cy="50" r="5"/><circle cx="72" cy="50" r="4"/><circle cx="62" cy="70" r="5"/><circle cx="82" cy="72" r="4"/></g>${auge(92, 42, 4)}${auge(92, 58, 4)}`],
    ausruestung: ['Oktopus', `<g fill="none" stroke="#e0563b" stroke-width="10" stroke-linecap="round"><path d="M38 58Q30 86 12 82M46 64Q42 92 30 94M60 66Q60 90 56 95M72 62Q78 90 92 92M80 56Q90 78 106 74"/></g><path d="M28 40Q28 6 60 6T92 40Q92 68 60 68T28 40Z" fill="#ff6f51"/><path d="M28 40Q28 68 60 68Q84 68 90 50Q70 60 50 54T28 40Z" fill="#e0563b"/>${auge(50, 38, 8)}${auge(72, 38, 8)}`],
    planung: ['Anemonenfisch', `<g fill="none" stroke="#c98be0" stroke-width="8" stroke-linecap="round"><path d="M14 96Q10 80 18 68M30 96Q32 78 26 66M88 96Q94 80 86 70M102 96Q98 84 106 74"/></g><path d="M26 44L6 28Q2 44 8 62Z" fill="#ff8a1f"/><path d="M22 44Q36 14 66 16Q96 20 102 42Q94 68 64 70Q36 70 22 44Z" fill="#ff8a1f"/><path d="M38 23Q34 44 40 65L50 69Q44 44 50 18ZM72 17Q66 44 72 69L82 65Q78 44 84 21Z" fill="#fff" stroke="#06303a" stroke-width="2"/>${auge(91, 38, 5)}`],
    zeichen: ['Einsiedlerkrebs', `<path d="M10 72Q6 30 44 16Q76 14 80 50Q80 78 50 80T10 72Z" fill="#e9b27a"/><path d="M24 70Q18 40 46 30Q66 32 66 52Q64 66 48 64Q38 58 46 48" fill="none" stroke="#b5743c" stroke-width="5" stroke-linecap="round"/><g fill="none" stroke="#d9452f" stroke-width="7" stroke-linecap="round"><path d="M70 76L62 92M80 76L80 93M88 72L100 90"/></g><path d="M66 52Q92 46 94 66Q90 82 68 78Z" fill="#f0634a"/><path d="M84 50L88 34M92 52L100 38" stroke="#d9452f" stroke-width="4" stroke-linecap="round"/>${auge(88, 32, 5)}${auge(101, 36, 5)}<path d="M92 66Q112 58 112 74Q108 86 94 78Z" fill="#f0634a"/>`],
    umwelt: ['Walhai', `<path d="M16 46L0 22Q14 26 26 40L24 56L4 74Q6 58 16 46Z" fill="#2c6f92"/><path d="M54 30L50 10L72 28ZM56 62L44 88L74 64Z" fill="#2c6f92"/><path d="M16 46Q40 24 78 26Q112 30 114 46Q112 64 76 68Q40 68 16 46Z" fill="#3f8fb5"/><path d="M16 46Q50 60 114 50Q110 66 76 68Q40 68 16 46Z" fill="#e6f3f5"/><g fill="#d8f0f5"><circle cx="40" cy="40" r="2.500"/><circle cx="52" cy="35" r="2.500"/><circle cx="54" cy="46" r="2.500"/><circle cx="66" cy="33" r="2.500"/><circle cx="68" cy="44" r="2.500"/><circle cx="80" cy="35" r="2.500"/><circle cx="84" cy="46" r="2.500"/></g><path d="M102 54L114 48" stroke="#06303a" stroke-width="3" stroke-linecap="round"/>${auge(99, 42, 4)}`],
    notfall: ['Barrakuda', `<path d="M14 50L0 34Q4 50 0 66Z" fill="#6d8791"/><path d="M36 42L30 26L48 38ZM74 38L72 24L86 38ZM40 58L36 72L52 60Z" fill="#6d8791"/><path d="M10 50Q50 32 92 40L116 52Q92 64 60 62T10 50Z" fill="#a9c0c8"/><path d="M10 50Q50 58 116 52Q92 64 60 62T10 50Z" fill="#e9f2f3"/><path d="M34 44L38 52M46 42L50 51M58 40L62 50M70 40L73 49" stroke="#5b7681" stroke-width="3"/><path d="M116 52L96 54" stroke="#06303a" stroke-width="2.500"/>${auge(93, 46, 4.500)}`],
    kohtao: ['Schwarzspitzen-Hai', `<path d="M18 48L2 16Q18 24 28 42L26 54L8 72Q10 58 18 48Z" fill="#8a949b"/><path d="M2 16Q10 19 15 25L10 32Z" fill="#1c2b33"/><path d="M50 32L58 8Q70 18 74 32Z" fill="#8a949b"/><path d="M55 17L58 8Q65 13 69 20Z" fill="#1c2b33"/><path d="M60 60L46 84Q64 80 78 62Z" fill="#8a949b"/><path d="M50 77L46 84Q54 83 61 78Z" fill="#1c2b33"/><path d="M18 48Q46 28 82 32Q108 38 116 48Q104 62 78 64Q44 64 18 48Z" fill="#a3adb3"/><path d="M18 48Q60 58 116 48Q104 62 78 64Q44 64 18 48Z" fill="#f2f5f5"/><path d="M80 44v9M86 44v9M74 44v9" stroke="#6d777e" stroke-width="2"/>${auge(99, 43, 3.500)}`]
  };
  const tier = (k, kl = '') => `<svg class="tier ${kl}" viewBox="0 0 118 100" aria-hidden="true">${TIER[k][1]}</svg>`;
  return { tier, tierName: k => TIER[k][0], zeichen, taucher, himmel, riff, fische, namen: Object.keys(Z) };
})();
