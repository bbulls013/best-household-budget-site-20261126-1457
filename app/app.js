// SakuRumah router and state. One in-memory book (seeded from data.js) feeds
// every view; edits on any page re-render the current page from the same
// state, so totals never drift apart. A copy is kept in localStorage when the
// browser allows it, and the seed data is used again when it does not.

import { BILLS, BUDGETS, CATEGORIES, GOALS, HOUSEHOLD, INCOME_SOURCES, TRANSACTIONS } from './data.js';
import { budgetsView, billsView, dashboardView, goalsView, notFoundView, reportView, settingsView, transactionsView } from './views.js';

const STORE_KEY = 'sakurumah-book-v1';

function seedState() {
  return {
    household: HOUSEHOLD,
    budgets: { ...BUDGETS },
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch (err) {
    // Storage unavailable (private mode, file restrictions): run on the seed.
  }
  return seedState();
}

function saveState() {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (err) {
    // Keep working in memory when storage refuses the write.
  }
}

let state = loadState();
let txFilter = { month: 'current', kind: 'all', cat: 'all', q: '' };
// Continue numbering after the highest id already in the book, so a restored
// book never reuses an id that a delete button still points at.
let nextId = 1000 + state.transactions.reduce((max, t) => {
  const n = Number(String(t.id).replace(/\D/g, ''));
  return Number.isFinite(n) && n > max ? n : max;
}, 0);

const appEl = document.getElementById('app');
const navLinks = document.querySelectorAll('[data-nav]');

const ROUTES = {
  '/': { title: 'Beranda', render: () => dashboardView(state) },
  '/transaksi': { title: 'Transaksi', render: () => transactionsView(state, txFilter) },
  '/anggaran': { title: 'Anggaran', render: () => budgetsView(state) },
  '/tagihan': { title: 'Tagihan', render: () => billsView(state) },
  '/tabungan': { title: 'Tabungan', render: () => goalsView(state) },
  '/laporan': { title: 'Laporan', render: () => reportView(state) },
  '/pengaturan': { title: 'Pengaturan', render: () => settingsView(state) },
};

function currentPath() {
  const hash = window.location.hash.replace(/^#/, '');
  return hash === '' ? '/' : hash;
}

function render() {
  window.__shotReady = false;
  const path = currentPath();
  const route = ROUTES[path];
  document.title = route ? `${route.title} · SakuRumah` : 'Tidak ditemukan · SakuRumah';
  appEl.innerHTML = route ? route.render() : notFoundView();
  navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + path));
  wirePage(path);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refresh() {
  saveState();
  render();
}

function wirePage(path) {
  if (path === '/transaksi') wireTransactions();
  if (path === '/anggaran') wireBudgets();
  if (path === '/tagihan') wireBills();
  if (path === '/tabungan') wireGoals();
  if (path === '/pengaturan') wireSettings();
}

function fillCatOptions(kind) {
  const sel = document.getElementById('tx-cat');
  if (!sel) return;
  const items = kind === 'in' ? INCOME_SOURCES : CATEGORIES;
  sel.innerHTML = items.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
}

function wireTransactions() {
  const kindSel = document.getElementById('tx-kind');
  if (kindSel) {
    fillCatOptions(kindSel.value);
    kindSel.addEventListener('change', () => fillCatOptions(kindSel.value));
  }
  const form = document.getElementById('tx-form');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const amount = Number(fd.get('amount'));
      const desc = String(fd.get('desc') || '').trim();
      const date = String(fd.get('date') || '');
      if (!desc || !date || !(amount > 0)) return;
      state.transactions.push({
        id: 'u' + nextId++,
        date,
        kind: String(fd.get('kind')),
        cat: String(fd.get('cat')),
        desc,
        amount,
        member: String(fd.get('member')),
      });
      txFilter = { month: 'all', kind: 'all', cat: 'all', q: '' };
      refresh();
      const note = document.getElementById('tx-note');
      if (note) note.textContent = 'Transaksi tersimpan. Total beranda, anggaran, dan laporan sudah ikut berubah.';
    });
  }
  const bind = (id, key) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => { txFilter[key] = el.value; render(); });
  };
  bind('f-month', 'month');
  bind('f-kind', 'kind');
  bind('f-cat', 'cat');
  const q = document.getElementById('f-q');
  if (q) {
    q.addEventListener('input', () => {
      txFilter.q = q.value;
      const pos = q.selectionStart;
      render();
      const again = document.getElementById('f-q');
      if (again) { again.focus(); again.setSelectionRange(pos, pos); }
    });
  }
  appEl.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== btn.getAttribute('data-delete'));
      refresh();
    });
  });
}

function wireBudgets() {
  appEl.querySelectorAll('.budget-edit').forEach((form) => {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const limit = Number(new FormData(form).get('limit'));
      if (limit > 0) {
        state.budgets[form.getAttribute('data-cat')] = limit;
        refresh();
      }
    });
  });
}

function wireBills() {
  appEl.querySelectorAll('[data-pay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === btn.getAttribute('data-pay'));
      if (bill) {
        bill.status = 'lunas';
        state.transactions.push({
          id: 'u' + nextId++,
          date: bill.due > '2026-11-26' ? '2026-11-26' : bill.due,
          kind: 'out',
          cat: bill.cat,
          desc: 'Bayar tagihan: ' + bill.name,
          amount: bill.amount,
          member: 'Bima',
        });
        refresh();
      }
    });
  });
}

function wireGoals() {
  appEl.querySelectorAll('.goal-add').forEach((form) => {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      const goal = state.goals.find((g) => g.id === form.getAttribute('data-goal'));
      if (goal && amount > 0) {
        goal.saved = Math.min(goal.target, goal.saved + amount);
        refresh();
      }
    });
  });
}

function wireSettings() {
  const form = document.getElementById('household-form');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = String(new FormData(form).get('household') || '').trim();
      if (name) {
        state.household = name;
        refresh();
      }
    });
  }
  const copyBtn = document.getElementById('copy-export');
  const box = document.getElementById('export-box');
  const note = document.getElementById('settings-note');
  if (copyBtn && box) {
    copyBtn.addEventListener('click', () => {
      box.select();
      let done = false;
      try { done = document.execCommand('copy'); } catch (err) { done = false; }
      if (note) note.textContent = done ? 'JSON tersalin ke papan klip.' : 'Teks sudah dipilih — tekan Ctrl+C untuk menyalin.';
    });
  }
  const resetBtn = document.getElementById('reset-data');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state = seedState();
      txFilter = { month: 'current', kind: 'all', cat: 'all', q: '' };
      try { window.localStorage.removeItem(STORE_KEY); } catch (err) { /* nothing to clear */ }
      refresh();
      const n = document.getElementById('settings-note');
      if (n) n.textContent = 'Data dikembalikan ke catatan awal Keluarga Laras.';
    });
  }
}

window.addEventListener('hashchange', render);
render();
