/* =====================================================================
   scenes-part4.js — Part 4 · Rakan Alsuwaida · pages 12–14
   Physical assessment, WHO growth charts, developmental assessment.
   ===================================================================== */

/* WHO 2007 growth reference, BOYS, percentiles P3 P15 P50 P85 P97.
   Copied from the WHO percentile tables (weight-for-age 5–10 y,
   height-for-age 5–19 y, BMI-for-age 5–19 y), every 3 months from 61 to 96
   months. LMS at 72 months is used to work out F.S.'s z-score. */
var WHO_BOYS = {
  months: [61, 63, 66, 69, 72, 75, 78, 81, 84, 87, 90, 93, 96],
  weight: { unit: 'kg', lms72: [-0.3180, 20.5137, 0.13372], rows: [
    [14.6, 16.2, 18.5, 21.2, 23.8], [14.8, 16.5, 18.9, 21.6, 24.3], [15.3, 17.0, 19.4, 22.3, 25.1], [15.7, 17.4, 19.9, 23.0, 25.8],
    [16.1, 17.9, 20.5, 23.6, 26.7], [16.5, 18.4, 21.1, 24.3, 27.5], [17.0, 18.9, 21.7, 25.0, 28.3], [17.5, 19.4, 22.3, 25.8, 29.2],
    [17.9, 19.9, 22.9, 26.5, 30.1], [18.4, 20.5, 23.5, 27.3, 31.1], [18.8, 21.0, 24.1, 28.1, 32.0], [19.3, 21.5, 24.8, 28.9, 33.0], [19.8, 22.0, 25.4, 29.7, 34.0]] },
  height: { unit: 'cm', lms72: [1, 115.9509, 0.04249], rows: [
    [101.6, 105.5, 110.3, 115.0, 118.9], [102.6, 106.5, 111.3, 116.2, 120.1], [104.0, 108.0, 112.9, 117.8, 121.8], [105.4, 109.4, 114.5, 119.5, 123.5],
    [106.7, 110.8, 116.0, 121.1, 125.2], [108.0, 112.2, 117.4, 122.6, 126.9], [109.3, 113.6, 118.9, 124.2, 128.5], [110.5, 114.9, 120.3, 125.7, 130.1],
    [111.8, 116.3, 121.7, 127.2, 131.7], [113.0, 117.6, 123.1, 128.7, 133.3], [114.3, 118.9, 124.5, 130.2, 134.8], [115.5, 120.2, 125.9, 131.7, 136.4], [116.6, 121.4, 127.3, 133.1, 137.9]] },
  bmi: { unit: 'kg/m²', lms72: [-0.9921, 15.3062, 0.08682], rows: [
    [13.1, 14.0, 15.3, 16.7, 18.1], [13.1, 14.0, 15.3, 16.7, 18.1], [13.1, 14.0, 15.3, 16.7, 18.1], [13.1, 14.0, 15.3, 16.8, 18.2],
    [13.2, 14.0, 15.3, 16.8, 18.3], [13.2, 14.1, 15.3, 16.9, 18.4], [13.2, 14.1, 15.4, 16.9, 18.5], [13.2, 14.1, 15.4, 17.0, 18.6],
    [13.3, 14.2, 15.5, 17.1, 18.8], [13.3, 14.2, 15.5, 17.2, 18.9], [13.3, 14.3, 15.6, 17.3, 19.0], [13.4, 14.3, 15.7, 17.4, 19.2], [13.4, 14.4, 15.7, 17.5, 19.4]] }
};
// F.S.: measured value, plotted at 72 months (6 y 0 m; exact months not recorded in the case file)
var FS_GROWTH = { ageMonths: 72, weight: 18, height: 112, bmi: 18 / (1.12 * 1.12) };

function whoZ(lms, x) { var L = lms[0], M = lms[1], S = lms[2]; return (Math.pow(x / M, L) - 1) / (L * S); }
function normCdf(z) { // Abramowitz-Stegun approximation
  var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2);
  var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
function ordinal(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

function buildGrowthCharts(host) {
  var NS = 'http://www.w3.org/2000/svg', W = 530, H = 560, L = 78, R = 20, T = 56, Bm = 62;
  var specs = [
    { key: 'weight', title: 'Weight-for-age', y0: 12, y1: 36, tick: 4, val: FS_GROWTH.weight, fmt: '18 kg' },
    { key: 'height', title: 'Height-for-age', y0: 96, y1: 140, tick: 8, val: FS_GROWTH.height, fmt: '112 cm' },
    { key: 'bmi', title: 'BMI-for-age', y0: 12, y1: 20, tick: 2, val: FS_GROWTH.bmi, fmt: '14.3 kg/m²' }
  ];
  var results = {};
  specs.forEach(function (sp, i) {
    var d = WHO_BOYS[sp.key], div = document.createElement('div'); div.className = 'gchart diagram';
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    function X(m) { return L + (m - 60) / 36 * (W - L - R); }
    function Y(v) { return T + (1 - (v - sp.y0) / (sp.y1 - sp.y0)) * (H - T - Bm); }
    function el(tag, attrs, text) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; svg.appendChild(e); return e; }
    var frame = document.createElementNS(NS, 'g'); frame.setAttribute('data-step', '1');
    function fel(tag, attrs, text) { var e = el(tag, attrs, text); frame.appendChild(e); return e; }
    fel('text', { x: L, y: 34, 'class': 'ttl' }, sp.title + ' · ' + d.unit);
    for (var v = sp.y0; v <= sp.y1 + 1e-9; v += sp.tick) { fel('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), 'class': 'grid' }); fel('text', { x: L - 10, y: Y(v) + 7, 'text-anchor': 'end' }, String(v)); }
    [60, 72, 84, 96].forEach(function (m) { fel('line', { x1: X(m), x2: X(m), y1: T, y2: H - Bm, 'class': 'grid' }); fel('text', { x: X(m), y: H - Bm + 30, 'text-anchor': 'middle' }, (m / 12) + ' y'); });
    fel('line', { x1: L, x2: W - R, y1: H - Bm, y2: H - Bm, 'class': 'axis' }); fel('line', { x1: L, x2: L, y1: T, y2: H - Bm, 'class': 'axis' });
    fel('text', { x: (L + W - R) / 2, y: H - 4, 'text-anchor': 'middle' }, 'age (years)');
    svg.appendChild(frame);
    var names = ['3rd', '15th', '50th', '85th', '97th'], cls = ['p3', 'pc', 'p50', 'pc', 'p3'];
    for (var p = 0; p < 5; p++) {
      var dstr = d.rows.map(function (r, k) { return (k ? 'L' : 'M') + X(WHO_BOYS.months[k]).toFixed(1) + ',' + Y(r[p]).toFixed(1); }).join(' ');
      el('path', { d: dstr, 'class': cls[p] + ' draw', 'data-step': '1', 'data-dur': '1.4' });
      el('text', { x: W - R - 4, y: Y(d.rows[d.rows.length - 1][p]) - 6, 'text-anchor': 'end', 'data-step': '1', style: 'font-size:24px' }, names[p]);
    }
    var z = whoZ(d.lms72, sp.val), pct = Math.round(normCdf(z) * 100);
    results[sp.key] = { z: z, pct: pct };
    var g = document.createElementNS(NS, 'g'); g.setAttribute('data-step', String(i + 2));
    var cx = X(FS_GROWTH.ageMonths), cy = Y(sp.val);
    var guide = document.createElementNS(NS, 'path'); guide.setAttribute('d', 'M' + cx + ',' + (H - Bm) + ' V' + cy + ' H' + L); guide.setAttribute('stroke', 'rgba(217,71,91,0.55)'); guide.setAttribute('stroke-dasharray', '5 6'); guide.setAttribute('fill', 'none'); guide.setAttribute('stroke-width', '2'); g.appendChild(guide);
    var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', 11); c.setAttribute('class', 'pt'); g.appendChild(c);
    var t1 = document.createElementNS(NS, 'text'); t1.setAttribute('x', cx + 22); t1.setAttribute('y', cy + 50); t1.setAttribute('class', 'ptl'); t1.textContent = 'F.S. ' + sp.fmt; g.appendChild(t1);
    var t2 = document.createElementNS(NS, 'text'); t2.setAttribute('x', cx + 22); t2.setAttribute('y', cy + 80); t2.textContent = '≈ ' + ordinal(pct) + ' percentile · z ' + z.toFixed(2); g.appendChild(t2);
    svg.appendChild(g);
    div.appendChild(svg); host.appendChild(div);
  });
  return results;
}

Deck.extras.part4 = function (B) {
  var P = Deck.settings.parts[3].presenter;

  K.page(B, {
    title: 'Physical assessment', presenter: P, key: 'physical',
    cloud: ['grid', { x: 0, y: -0.3, z: -1, scale: 0.9, tilt: 0.1, spin: 0, lock: 1, lockAngle: 0, opacity: 0.15, swirl: 1 }],
    bg: ['#0a1122', '#04060c'],
    notes: [
      'Thank you, Abdulaziz. Physical assessment on day 2 at 08:00. All values are compared with norms for a 6-year-old from Hockenberry, 2023.',
      'Temperature 37.9 orally: low-grade fever, but below the 38.5 threshold that triggers blood cultures and IV antibiotics in SCD. Apical heart rate 128, above 70 to 120: tachycardia from pain, anemia and low volume. Respiratory rate 26 counted for a full minute: slightly high, with shallow breaths because of back pain.',
      'Blood pressure 104 over 64 with a child cuff: normal. SpO2 97% on room air: normal, no oxygen needed. Pain on Wong-Baker FACES, suitable from about 3 years: 8 on admission, 6 now.',
      'Head-to-toe: he is alert but lying still and guarding his legs, pale, and clings to his mother. Lips and mucosa are dry; capillary refill 2 seconds; urine output was 0.9 mL/kg/h on admission, below the expected 1, and 1.4 in the last 12 hours. Chest clear; a soft flow murmur fits anemia.',
      'Abdomen soft; the spleen is not palpable. Both tibiae and the lumbar spine are tender, with no swelling, and he will not bear weight. Neuro: GCS 15, equal strength, no facial droop, which is important for stroke screening. Mild scleral jaundice; the IV in his left hand is clean; no priapism. In the last 24 hours: 1,792 mL in and 520 mL of urine out.'
    ]
  });

  var res = buildGrowthCharts(document.getElementById('gcharts'));
  var pc = function (k) { return res[k].pct; };
  K.page(B, {
    title: 'Growth', key: 'growth',
    cloud: ['growth', { x: 0, y: -1.2, z: -3, scale: 0.9, tilt: 0, spin: 0, lock: 1, lockAngle: 0, opacity: 0.05, swirl: 1 }],
    notes: [
      'We plotted F.S. on the WHO 2007 growth reference for boys aged 5 to 19. These are the 3rd, 15th, 50th, 85th and 97th percentile lines. Note: the case file gives his age as 6 years, so we plotted him at 6 years 0 months.',
      'Weight 18 kg: about the ' + ordinal(pc('weight')) + ' percentile. Within the normal range, on the lower side.',
      'Height 112 cm: about the ' + ordinal(pc('height')) + ' percentile. Also normal, on the lower side.',
      'BMI 14.3: about the ' + ordinal(pc('bmi')) + ' percentile, normal. So his growth is proportionate but below the median, which is a common pattern in children with sickle cell disease. We will keep tracking his growth at clinic visits.'
    ]
  });

  K.page(B, {
    title: 'Development', key: 'development',
    cloud: ['drift', { x: 0, y: 0, z: 0, scale: 1, tilt: 0, spin: 0.03, lock: 0, opacity: 0.3, swirl: 1.2 }],
    notes: [
      'Development, and how it shapes our nursing care.',
      'On the CDC 5-to-6-year checklist he hops on one foot, draws a person, speaks in full sentences, counts to 10 and follows game rules. All achieved; right now pain limits him, so we plan play within his pain limits.',
      'Erikson: he is moving from initiative versus guilt to industry versus inferiority. He worries about school and friends. So we let him make small choices, praise his cooperation and keep a link to school with homework and drawing.',
      'Piaget: he is preoperational, with magical thinking, and may believe the illness is a punishment. We use simple, concrete words, medical play with a doll before procedures, and tell him clearly that the pain is not his fault.',
      'His response to hospital: fear of needles, mild regression, he wants to be fed, and he sleeps with the light on. His mother stays for procedures, we use topical anesthetic, and we use drawing and tablet games. Now Ibrahim will present the labs and medicines.'
    ]
  });
};
