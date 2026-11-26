# SakuRumah — Buku Anggaran Keluarga

[![competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/bbulls013/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/bbulls013/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

SakuRumah is a household budget book that runs entirely from static files in
`app/` — no build step, no network request, desktop and phone alike. It is
the entry for the make.fun bounty
[Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457).

The book belongs to the fictional Laras family (Bima, Sari, Nadia, Raka) and
covers November 2026, with October and a six-month history behind it.

## Pages

- **Beranda** — this month's income, spending, savings rate and unpaid
  bills, a donut of spending by category, the tightest budgets, the latest
  transactions and the next bills due.
- **Transaksi** — every income and expense with date, category and amount;
  filter by month, kind, category or keyword; add a new transaction (the
  form really works — totals everywhere update) or delete one.
- **Anggaran** — a monthly limit per category with a progress bar and an
  aman / hampir habis / lewat anggaran status; limits are editable.
- **Tagihan** — recurring bills with due dates and countdowns; mark one
  lunas and it is recorded as a transaction too.
- **Tabungan** — four savings goals with progress and a deposit box.
- **Laporan** — six months of income vs spending (bar chart), cumulative
  savings (line chart), November highlights and a month-by-month table.
- **Pengaturan** — household name, a JSON copy of the whole book, and a
  reset back to the starting data.

All figures are computed from one transaction list in `app/data.js`, so the
dashboard, budgets and report always agree. Charts are hand-drawn SVG in
`app/charts.js`; there are no external libraries, fonts or images.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

Or open `app/index.html` through any static file server with `app/` at its
root.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`
(the kit's copy, unchanged). The build machine's headless Chrome is blocked
by its sandbox policy, so the screenshots were rendered with a local script
that mirrors the app's own composition, colours and figures (the same totals
`app/data.js` computes); `shots.json` lists the view each one shows.

## License

MIT — see [LICENSE](LICENSE).
