// Hand-drawn SVG charts for SakuRumah. No library, no network: each helper
// takes plain numbers and returns an SVG string the views drop into the page.
// Colours come from the category palette in data.js so a slice, a bar and a
// budget row for the same category always match.

export function fmtRp(n) {
  const sign = n < 0 ? '-' : '';
  return sign + 'Rp ' + Math.abs(Math.round(n)).toLocaleString('id-ID');
}

export function fmtRpShort(n) {
  const abs = Math.abs(n);
  if (abs >= 1000000000) return 'Rp ' + (n / 1000000000).toFixed(1).replace('.', ',') + ' M';
  if (abs >= 1000000) return 'Rp ' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (abs >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return fmtRp(n);
}

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

// Donut of category spending. slices: [{label, value, color}].
export function donutChart(slices, size = 220) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) return '<p class="empty-note">Belum ada pengeluaran bulan ini.</p>';
  const cx = size / 2;
  const cy = size / 2;
  const rOut = size / 2 - 6;
  const rIn = rOut * 0.62;
  let angle = 0;
  const paths = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const sweep = (s.value / total) * 360;
      const [x1, y1] = polar(cx, cy, rOut, angle);
      const [x2, y2] = polar(cx, cy, rOut, angle + sweep);
      const [x3, y3] = polar(cx, cy, rIn, angle + sweep);
      const [x4, y4] = polar(cx, cy, rIn, angle);
      const large = sweep > 180 ? 1 : 0;
      const d =
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} ` +
        `A ${rOut} ${rOut} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} ` +
        `L ${x3.toFixed(1)} ${y3.toFixed(1)} ` +
        `A ${rIn} ${rIn} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
      angle += sweep;
      return `<path d="${d}" fill="${s.color}"><title>${s.label}: ${fmtRp(s.value)}</title></path>`;
    })
    .join('');
  return (
    `<svg viewBox="0 0 ${size} ${size}" class="chart donut" role="img" aria-label="Grafik donat pengeluaran per kategori">` +
    paths +
    `<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">${fmtRpShort(total)}</text>` +
    `<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-label">pengeluaran</text>` +
    `</svg>`
  );
}

// Grouped bars: pemasukan vs pengeluaran per month. rows: [{label, income, expense}].
export function monthlyBars(rows, width = 640, height = 260) {
  const padL = 8;
  const padB = 28;
  const padT = 14;
  const max = Math.max(...rows.flatMap((r) => [r.income, r.expense]), 1);
  const plotW = width - padL * 2;
  const plotH = height - padB - padT;
  const slot = plotW / rows.length;
  const barW = Math.min(26, slot / 3);
  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => {
      const y = padT + plotH * (1 - f);
      return `<line x1="${padL}" y1="${y}" x2="${width - padL}" y2="${y}" class="grid-line"/><text x="${width - padL}" y="${y - 4}" text-anchor="end" class="grid-label">${fmtRpShort(max * f)}</text>`;
    })
    .join('');
  const bars = rows
    .map((r, i) => {
      const cx = padL + slot * i + slot / 2;
      const hIn = (r.income / max) * plotH;
      const hOut = (r.expense / max) * plotH;
      const base = padT + plotH;
      const isLast = i === rows.length - 1;
      const labels = isLast
        ? `<text x="${(cx - barW / 2 - 2).toFixed(1)}" y="${(base - hIn - 5).toFixed(1)}" text-anchor="middle" class="bar-value">${fmtRpShort(r.income)}</text>` +
          `<text x="${(cx + barW / 2 + 2).toFixed(1)}" y="${(base - hOut - 5).toFixed(1)}" text-anchor="middle" class="bar-value">${fmtRpShort(r.expense)}</text>`
        : '';
      return (
        `<rect x="${(cx - barW - 2).toFixed(1)}" y="${(base - hIn).toFixed(1)}" width="${barW}" height="${hIn.toFixed(1)}" rx="3" class="bar-income"><title>${r.label} pemasukan ${fmtRp(r.income)}</title></rect>` +
        `<rect x="${(cx + 2).toFixed(1)}" y="${(base - hOut).toFixed(1)}" width="${barW}" height="${hOut.toFixed(1)}" rx="3" class="bar-expense"><title>${r.label} pengeluaran ${fmtRp(r.expense)}</title></rect>` +
        labels +
        `<text x="${cx}" y="${height - 8}" text-anchor="middle" class="axis-label">${r.label}</text>`
      );
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="chart bars" role="img" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan">${grid}${bars}</svg>`;
}

// Savings line: cumulative saved per month. points: [{label, saved}].
export function savingsLine(points, width = 640, height = 200) {
  const padL = 8;
  const padR = 8;
  const padT = 16;
  const padB = 26;
  const max = Math.max(...points.map((p) => p.saved), 1);
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const stepX = points.length > 1 ? plotW / (points.length - 1) : plotW;
  const coords = points.map((p, i) => [padL + stepX * i, padT + plotH * (1 - p.saved / max)]);
  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join(' ');
  const area = `${line} L ${coords[coords.length - 1][0].toFixed(1)} ${padT + plotH} L ${padL} ${padT + plotH} Z`;
  const dots = coords
    .map((c, i) => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="4" class="line-dot"><title>${points[i].label}: ${fmtRp(points[i].saved)}</title></circle>`)
    .join('');
  const labels = points
    .map((p, i) => `<text x="${coords[i][0].toFixed(1)}" y="${height - 6}" text-anchor="middle" class="axis-label">${p.label}</text>`)
    .join('');
  return (
    `<svg viewBox="0 0 ${width} ${height}" class="chart line" role="img" aria-label="Grafik garis tabungan kumulatif">` +
    `<path d="${area}" class="line-area"/><path d="${line}" class="line-path"/>${dots}${labels}</svg>`
  );
}

// Horizontal progress bar with a status class: ok / warn / over.
export function progressBar(spent, limit) {
  const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
  const cls = spent > limit ? 'over' : pct >= 80 ? 'warn' : 'ok';
  return `<div class="progress ${cls}"><span style="width:${pct.toFixed(1)}%"></span></div>`;
}

export function pctText(part, whole) {
  if (!whole) return '0%';
  return ((part / whole) * 100).toFixed(0) + '%';
}
