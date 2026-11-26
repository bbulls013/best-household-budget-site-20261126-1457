// Page renderers for SakuRumah. Every view is a pure function of the book
// state (transactions, budgets, bills, goals), so adding a transaction on one
// page immediately changes the totals on every other page.

import { CATEGORIES, INCOME_SOURCES, MEMBERS, MONTH_HISTORY, TODAY } from './data.js';
import { donutChart, fmtRp, fmtRpShort, monthlyBars, pctText, progressBar, savingsLine } from './charts.js';

const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function catById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: id, color: '#7d8590', icon: '📦' };
}

export function sourceName(id) {
  const s = INCOME_SOURCES.find((x) => x.id === id);
  return s ? s.name : id;
}

export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTH_SHORT[m - 1]} ${y}`;
}

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function currentMonth() {
  return TODAY.slice(0, 7);
}

export function monthTotals(transactions, ym) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (!t.date.startsWith(ym)) continue;
    if (t.kind === 'in') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, saved: income - expense };
}

export function spentByCategory(transactions, ym) {
  const map = {};
  for (const c of CATEGORIES) map[c.id] = 0;
  for (const t of transactions) {
    if (t.kind === 'out' && t.date.startsWith(ym)) map[t.cat] = (map[t.cat] || 0) + t.amount;
  }
  return map;
}

export function sixMonths(transactions) {
  const rows = MONTH_HISTORY.map((h) => ({ label: h.label, income: h.income, expense: h.expense }));
  const oct = monthTotals(transactions, '2026-10');
  const nov = monthTotals(transactions, '2026-11');
  rows.push({ label: 'Okt', income: oct.income, expense: oct.expense });
  rows.push({ label: 'Nov', income: nov.income, expense: nov.expense });
  return rows;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

function txRow(t, showDelete) {
  const isIn = t.kind === 'in';
  const label = isIn ? sourceName(t.cat) : catById(t.cat).name;
  const icon = isIn ? '💰' : catById(t.cat).icon;
  const del = showDelete ? `<button class="icon-btn" data-delete="${t.id}" title="Hapus transaksi">✕</button>` : '';
  return (
    `<tr class="tx-row">` +
    `<td class="tx-date">${fmtDate(t.date)}</td>` +
    `<td><span class="tx-icon">${icon}</span> ${esc(t.desc)}<span class="tx-meta">${label} · ${esc(t.member)}</span></td>` +
    `<td class="tx-amount ${isIn ? 'in' : 'out'}">${isIn ? '+' : '−'} ${fmtRp(t.amount)}</td>` +
    `<td class="tx-act">${del}</td></tr>`
  );
}

function billDueLabel(bill) {
  if (bill.status === 'lunas') return '<span class="pill ok">Lunas</span>';
  const days = Math.round((Date.parse(bill.due) - Date.parse(TODAY)) / 86400000);
  if (days < 0) return `<span class="pill over">Lewat ${-days} hari</span>`;
  if (days === 0) return '<span class="pill warn">Jatuh tempo hari ini</span>';
  if (days <= 5) return `<span class="pill warn">${days} hari lagi</span>`;
  return `<span class="pill">${days} hari lagi</span>`;
}

function goalCard(g) {
  const pct = Math.min(100, (g.saved / g.target) * 100);
  const left = g.target - g.saved;
  return (
    `<article class="goal-card">` +
    `<div class="goal-head"><h3>${esc(g.name)}</h3><span class="goal-pct">${pct.toFixed(0)}%</span></div>` +
    `<p class="goal-note">${esc(g.note)} · target ${fmtDate(g.deadline)}</p>` +
    progressBar(g.saved, g.target) +
    `<p class="goal-figs"><strong>${fmtRp(g.saved)}</strong> dari ${fmtRp(g.target)} · kurang ${fmtRp(left)}</p>` +
    `<form class="goal-add" data-goal="${g.id}"><input type="number" name="amount" min="10000" step="10000" placeholder="Tambah setoran (Rp)" required><button type="submit">Setor</button></form>` +
    `</article>`
  );
}

// ---------------------------------------------------------------- dashboard
export function dashboardView(state) {
  const ym = currentMonth();
  const totals = monthTotals(state.transactions, ym);
  const spent = spentByCategory(state.transactions, ym);
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: spent[c.id] || 0, color: c.color })).sort((a, b) => b.value - a.value);
  const saveRate = totals.income ? ((totals.saved / totals.income) * 100).toFixed(0) : '0';
  const dayOfMonth = Number(TODAY.slice(8, 10));
  const dailyAvg = dayOfMonth > 0 ? Math.round(totals.expense / dayOfMonth) : 0;
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  const upcoming = state.bills.filter((b) => b.status !== 'lunas').sort((a, b) => a.due.localeCompare(b.due)).slice(0, 4);
  const topBudgets = CATEGORIES.map((c) => ({ c, used: spent[c.id] || 0, limit: state.budgets[c.id] || 0 }))
    .sort((a, b) => b.used / (b.limit || 1) - a.used / (a.limit || 1))
    .slice(0, 5);
  const legend = slices
    .filter((s) => s.value > 0)
    .map((s) => `<li><span class="dot" style="background:${s.color}"></span>${s.label}<strong>${fmtRpShort(s.value)}</strong></li>`)
    .join('');

  return `
  <section class="hero">
    <div>
      <h1>Selamat datang di SakuRumah</h1>
      <p class="hero-sub">Buku anggaran ${esc(state.household)} · ${monthLabel(ym)} · hari ini ${fmtDate(TODAY)}</p>
    </div>
    <a class="btn primary" href="#/transaksi">+ Catat transaksi</a>
  </section>

  <section class="stat-grid">
    <article class="stat income"><span class="stat-label">Pemasukan bulan ini</span><strong class="stat-value">${fmtRp(totals.income)}</strong><span class="stat-sub">dari ${state.transactions.filter((t) => t.kind === 'in' && t.date.startsWith(ym)).length} sumber</span></article>
    <article class="stat expense"><span class="stat-label">Pengeluaran bulan ini</span><strong class="stat-value">${fmtRp(totals.expense)}</strong><span class="stat-sub">${state.transactions.filter((t) => t.kind === 'out' && t.date.startsWith(ym)).length} transaksi · rata-rata ${fmtRpShort(dailyAvg)}/hari</span></article>
    <article class="stat saved"><span class="stat-label">Sisa &amp; tabungan</span><strong class="stat-value">${fmtRp(totals.saved)}</strong><span class="stat-sub">tingkat menabung ${saveRate}% dari pemasukan</span></article>
    <article class="stat bills"><span class="stat-label">Tagihan belum lunas</span><strong class="stat-value">${fmtRp(state.bills.filter((b) => b.status !== 'lunas').reduce((s, b) => s + b.amount, 0))}</strong><span class="stat-sub">${state.bills.filter((b) => b.status !== 'lunas').length} tagihan menunggu</span></article>
  </section>

  <section class="grid-2">
    <article class="card">
      <div class="card-head"><h2>Pengeluaran per kategori</h2><a href="#/anggaran">Lihat anggaran →</a></div>
      <div class="donut-wrap">${donutChart(slices)}<ul class="legend">${legend}</ul></div>
    </article>
    <article class="card">
      <div class="card-head"><h2>Anggaran paling terpakai</h2><a href="#/anggaran">Semua kategori →</a></div>
      ${topBudgets
        .map(
          ({ c, used, limit }) => `
        <div class="budget-line">
          <div class="budget-line-head"><span>${c.icon} ${c.name}</span><span>${fmtRp(used)} / ${fmtRp(limit)} · ${pctText(used, limit)}</span></div>
          ${progressBar(used, limit)}
        </div>`,
        )
        .join('')}
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <div class="card-head"><h2>Transaksi terakhir</h2><a href="#/transaksi">Semua transaksi →</a></div>
      <table class="tx-table"><tbody>${recent.map((t) => txRow(t, false)).join('')}</tbody></table>
    </article>
    <article class="card">
      <div class="card-head"><h2>Tagihan mendatang</h2><a href="#/tagihan">Jadwal tagihan →</a></div>
      <ul class="bill-list">
        ${upcoming.map((b) => `<li><div><strong>${esc(b.name)}</strong><span class="bill-meta">jatuh tempo ${fmtDate(b.due)} · ${b.every.toLowerCase()}</span></div><div class="bill-right"><strong>${fmtRp(b.amount)}</strong>${billDueLabel(b)}</div></li>`).join('')}
      </ul>
      <div class="card-head" style="margin-top:18px"><h2>Target tabungan</h2><a href="#/tabungan">Semua target →</a></div>
      ${state.goals
        .slice(0, 2)
        .map((g) => `<div class="budget-line"><div class="budget-line-head"><span>${esc(g.name)}</span><span>${fmtRpShort(g.saved)} / ${fmtRpShort(g.target)}</span></div>${progressBar(g.saved, g.target)}</div>`)
        .join('')}
    </article>
  </section>`;
}

// ------------------------------------------------------------- transactions
export function transactionsView(state, filter) {
  const ym = currentMonth();
  let list = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (filter.month === 'current') list = list.filter((t) => t.date.startsWith(ym));
  else if (filter.month === 'last') list = list.filter((t) => t.date.startsWith('2026-10'));
  if (filter.cat !== 'all') list = list.filter((t) => t.cat === filter.cat);
  if (filter.kind !== 'all') list = list.filter((t) => t.kind === filter.kind);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    list = list.filter((t) => t.desc.toLowerCase().includes(q) || t.member.toLowerCase().includes(q));
  }
  const sumIn = list.filter((t) => t.kind === 'in').reduce((s, t) => s + t.amount, 0);
  const sumOut = list.filter((t) => t.kind === 'out').reduce((s, t) => s + t.amount, 0);
  const catOptions = ['<option value="all">Semua kategori</option>']
    .concat(CATEGORIES.map((c) => `<option value="${c.id}" ${filter.cat === c.id ? 'selected' : ''}>${c.name}</option>`))
    .concat(INCOME_SOURCES.map((s) => `<option value="${s.id}" ${filter.cat === s.id ? 'selected' : ''}>${s.name}</option>`))
    .join('');
  const memberOptions = MEMBERS.map((m) => `<option>${m}</option>`).join('');
  const outCatOptions = CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  const inCatOptions = INCOME_SOURCES.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');

  return `
  <section class="page-head">
    <h1>Transaksi</h1>
    <p>Semua pemasukan dan pengeluaran keluarga. Tambah catatan baru lewat formulir di bawah — total di semua halaman ikut berubah.</p>
  </section>

  <section class="card">
    <h2>Catat transaksi baru</h2>
    <form id="tx-form" class="tx-form">
      <label>Jenis
        <select name="kind" id="tx-kind">
          <option value="out">Pengeluaran</option>
          <option value="in">Pemasukan</option>
        </select>
      </label>
      <label>Tanggal <input type="date" name="date" value="${TODAY}" required></label>
      <label>Keterangan <input type="text" name="desc" placeholder="cth. Belanja mingguan di pasar" required></label>
      <label>Kategori / sumber
        <select name="cat" id="tx-cat">${outCatOptions}${inCatOptions}</select>
      </label>
      <label>Nominal (Rp) <input type="number" name="amount" min="1000" step="500" placeholder="50000" required></label>
      <label>Dicatat oleh <select name="member">${memberOptions}</select></label>
      <button class="btn primary" type="submit">Simpan transaksi</button>
    </form>
    <p class="form-note" id="tx-note">Kategori mengikuti jenis: pengeluaran memakai kategori belanja, pemasukan memakai sumber pemasukan.</p>
  </section>

  <section class="card">
    <div class="filter-bar">
      <label>Bulan
        <select id="f-month">
          <option value="all" ${filter.month === 'all' ? 'selected' : ''}>Semua bulan</option>
          <option value="current" ${filter.month === 'current' ? 'selected' : ''}>${monthLabel(ym)}</option>
          <option value="last" ${filter.month === 'last' ? 'selected' : ''}>Oktober 2026</option>
        </select>
      </label>
      <label>Jenis
        <select id="f-kind">
          <option value="all" ${filter.kind === 'all' ? 'selected' : ''}>Semua</option>
          <option value="in" ${filter.kind === 'in' ? 'selected' : ''}>Pemasukan</option>
          <option value="out" ${filter.kind === 'out' ? 'selected' : ''}>Pengeluaran</option>
        </select>
      </label>
      <label>Kategori <select id="f-cat">${catOptions}</select></label>
      <label class="grow">Cari <input type="search" id="f-q" value="${esc(filter.q)}" placeholder="kata kunci atau nama anggota"></label>
    </div>
    <p class="filter-summary">${list.length} transaksi · pemasukan <strong class="in">${fmtRp(sumIn)}</strong> · pengeluaran <strong class="out">${fmtRp(sumOut)}</strong> · selisih <strong>${fmtRp(sumIn - sumOut)}</strong></p>
    <table class="tx-table full">
      <thead><tr><th>Tanggal</th><th>Keterangan</th><th class="num">Nominal</th><th></th></tr></thead>
      <tbody>${list.length ? list.map((t) => txRow(t, true)).join('') : '<tr><td colspan="4" class="empty-note">Tidak ada transaksi yang cocok dengan saringan ini.</td></tr>'}</tbody>
    </table>
  </section>`;
}

// ------------------------------------------------------------------ budgets
export function budgetsView(state) {
  const ym = currentMonth();
  const spent = spentByCategory(state.transactions, ym);
  const totalLimit = Object.values(state.budgets).reduce((s, n) => s + n, 0);
  const totalSpent = Object.values(spent).reduce((s, n) => s + n, 0);
  const rows = CATEGORIES.map((c) => {
    const used = spent[c.id] || 0;
    const limit = state.budgets[c.id] || 0;
    const left = limit - used;
    const status = used > limit ? '<span class="pill over">Lewat anggaran</span>' : used / (limit || 1) >= 0.8 ? '<span class="pill warn">Hampir habis</span>' : '<span class="pill ok">Aman</span>';
    return `
    <article class="budget-card">
      <div class="budget-card-head">
        <span class="cat-chip" style="background:${c.color}">${c.icon}</span>
        <div><h3>${c.name}</h3><span class="budget-sub">${pctText(used, limit)} terpakai</span></div>
        ${status}
      </div>
      ${progressBar(used, limit)}
      <p class="budget-figs">Terpakai <strong>${fmtRp(used)}</strong> · batas ${fmtRp(limit)} · sisa <strong class="${left < 0 ? 'out' : ''}">${fmtRp(left)}</strong></p>
      <form class="budget-edit" data-cat="${c.id}">
        <label>Ubah batas <input type="number" name="limit" min="100000" step="50000" value="${limit}"></label>
        <button type="submit">Simpan</button>
      </form>
    </article>`;
  }).join('');

  return `
  <section class="page-head">
    <h1>Anggaran per kategori</h1>
    <p>Batas belanja ${monthLabel(ym)} untuk ${esc(state.household)}. Total batas <strong>${fmtRp(totalLimit)}</strong>, sudah terpakai <strong>${fmtRp(totalSpent)}</strong> (${pctText(totalSpent, totalLimit)}).</p>
  </section>
  <section class="budget-grid">${rows}</section>
  <section class="card tip-card">
    <h2>Catatan bulan ini</h2>
    <p>Kategori yang melewati 80% batas ditandai kuning, yang lewat batas ditandai merah. Naikkan atau turunkan batas lewat kotak “Ubah batas” pada tiap kartu — bilah kemajuan dan statusnya langsung menyesuaikan.</p>
  </section>`;
}

// -------------------------------------------------------------------- bills
export function billsView(state) {
  const waiting = state.bills.filter((b) => b.status !== 'lunas').sort((a, b) => a.due.localeCompare(b.due));
  const paid = state.bills.filter((b) => b.status === 'lunas').sort((a, b) => b.due.localeCompare(a.due));
  const next30 = waiting.filter((b) => Date.parse(b.due) - Date.parse(TODAY) <= 30 * 86400000).reduce((s, b) => s + b.amount, 0);
  const row = (b, action) => `
    <li class="bill-row">
      <div class="bill-main">
        <strong>${esc(b.name)}</strong>
        <span class="bill-meta">${catById(b.cat).name} · ${b.every} · jatuh tempo ${fmtDate(b.due)}</span>
      </div>
      <div class="bill-right"><strong>${fmtRp(b.amount)}</strong>${billDueLabel(b)}</div>
      ${action ? `<button class="btn small" data-pay="${b.id}">Tandai lunas</button>` : ''}
    </li>`;
  return `
  <section class="page-head">
    <h1>Tagihan &amp; jadwal rutin</h1>
    <p>Semua pembayaran berulang keluarga dalam satu daftar. Tagihan yang jatuh tempo dalam 30 hari ke depan berjumlah <strong>${fmtRp(next30)}</strong>.</p>
  </section>
  <section class="card">
    <h2>Menunggu pembayaran (${waiting.length})</h2>
    <ul class="bill-list big">${waiting.map((b) => row(b, true)).join('') || '<li class="empty-note">Semua tagihan sudah lunas. 🎉</li>'}</ul>
  </section>
  <section class="card">
    <h2>Sudah lunas bulan ini (${paid.length})</h2>
    <ul class="bill-list big">${paid.map((b) => row(b, false)).join('') || '<li class="empty-note">Belum ada tagihan lunas tercatat.</li>'}</ul>
  </section>`;
}

// -------------------------------------------------------------------- goals
export function goalsView(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head">
    <h1>Target tabungan</h1>
    <p>Sudah terkumpul <strong>${fmtRp(totalSaved)}</strong> dari total target <strong>${fmtRp(totalTarget)}</strong> (${pctText(totalSaved, totalTarget)}). Setor lewat kotak pada tiap kartu untuk menambah tabungan.</p>
  </section>
  <section class="goal-grid">${state.goals.map(goalCard).join('')}</section>
  <section class="card tip-card">
    <h2>Urutan prioritas</h2>
    <p>Dana darurat didahulukan sampai setara tiga bulan pengeluaran rutin, baru liburan dan tabungan sekolah. Setoran kecil yang rutin lebih ringan daripada setoran besar yang jarang.</p>
  </section>`;
}

// ------------------------------------------------------------------- report
export function reportView(state) {
  const rows = sixMonths(state.transactions);
  let running = 0;
  const cumulative = rows.map((r) => {
    running += r.income - r.expense;
    return { label: r.label, saved: running };
  });
  const nov = monthTotals(state.transactions, currentMonth());
  const oct = monthTotals(state.transactions, '2026-10');
  const spentNov = spentByCategory(state.transactions, currentMonth());
  const topCat = CATEGORIES.map((c) => ({ c, used: spentNov[c.id] || 0 })).sort((a, b) => b.used - a.used)[0];
  const expDelta = oct.expense ? (((nov.expense - oct.expense) / oct.expense) * 100).toFixed(1).replace('.', ',') : '0';
  const tableRows = rows
    .map((r, i) => `<tr><td>${r.label} 2026</td><td class="num in">${fmtRp(r.income)}</td><td class="num out">${fmtRp(r.expense)}</td><td class="num">${fmtRp(r.income - r.expense)}</td><td class="num">${pctText(r.income - r.expense, r.income)}</td><td class="num">${fmtRp(cumulative[i].saved)}</td></tr>`)
    .join('');
  return `
  <section class="page-head">
    <h1>Laporan bulanan</h1>
    <p>Ringkasan enam bulan terakhir, Juni–November 2026. Angka Oktober dan November dihitung langsung dari daftar transaksi.</p>
  </section>
  <section class="card">
    <div class="card-head"><h2>Pemasukan vs pengeluaran</h2><span class="chart-legend"><span class="dot income-dot"></span>Pemasukan <span class="dot expense-dot"></span>Pengeluaran</span></div>
    ${monthlyBars(rows)}
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Tabungan kumulatif</h2>
      ${savingsLine(cumulative)}
      <p class="card-note">Selisih pemasukan dan pengeluaran yang ditumpuk dari Juni sampai November.</p>
    </article>
    <article class="card insight">
      <h2>Sorotan November</h2>
      <ul>
        <li>Tingkat menabung bulan ini <strong>${pctText(nov.saved, nov.income)}</strong> dari pemasukan ${fmtRp(nov.income)}.</li>
        <li>Pengeluaran terbesar: <strong>${topCat.c.name}</strong> sebesar ${fmtRp(topCat.used)}.</li>
        <li>Dibanding Oktober, pengeluaran ${Number(expDelta.replace(',', '.')) >= 0 ? 'naik' : 'turun'} <strong>${expDelta.replace('-', '')}%</strong>.</li>
        <li>Sisa bulan ini <strong>${fmtRp(nov.saved)}</strong> — cukup untuk menutup tagihan 30 hari ke depan.</li>
      </ul>
    </article>
  </section>
  <section class="card">
    <h2>Tabel enam bulan</h2>
    <table class="tx-table full report-table">
      <thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Tabungan</th><th class="num">% menabung</th><th class="num">Kumulatif</th></tr></thead>
      <tbody>${tableRows}</tbody>
    </table>
  </section>`;
}

// ----------------------------------------------------------------- settings
export function settingsView(state) {
  const exportJson = esc(JSON.stringify({ household: state.household, budgets: state.budgets, transactions: state.transactions, bills: state.bills, goals: state.goals }, null, 2));
  return `
  <section class="page-head">
    <h1>Pengaturan</h1>
    <p>Nama rumah tangga, anggota, dan salinan data buku anggaran ini.</p>
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Rumah tangga</h2>
      <form id="household-form" class="stack-form">
        <label>Nama rumah tangga <input type="text" name="household" value="${esc(state.household)}" required></label>
        <label>Mata uang <input type="text" value="Rupiah (Rp)" disabled></label>
        <label>Anggota <input type="text" value="${MEMBERS.join(', ')}" disabled></label>
        <button class="btn primary" type="submit">Simpan nama</button>
      </form>
      <p class="card-note">Nama ini tampil di beranda dan judul halaman. Anggota keluarga: ${MEMBERS.join(', ')}.</p>
    </article>
    <article class="card">
      <h2>Data buku ini</h2>
      <p class="card-note">${state.transactions.length} transaksi · ${state.bills.length} tagihan · ${state.goals.length} target tabungan. Semua data tersimpan di berkas situs ini sendiri — tidak ada yang dikirim ke mana pun.</p>
      <label class="export-label">Salinan JSON (pilih semua lalu salin untuk cadangan)
        <textarea id="export-box" rows="12" readonly>${exportJson}</textarea>
      </label>
      <button class="btn" id="copy-export" type="button">Salin JSON</button>
      <button class="btn danger" id="reset-data" type="button">Kembalikan data awal</button>
      <p class="form-note" id="settings-note"></p>
    </article>
  </section>`;
}

export function notFoundView() {
  return `
  <section class="card empty-page">
    <h1>Halaman tidak ditemukan</h1>
    <p>Tautan itu tidak mengarah ke halaman mana pun di SakuRumah.</p>
    <p><a class="btn primary" href="#/">Kembali ke beranda</a></p>
  </section>`;
}
