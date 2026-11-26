// SakuRumah seed data — the Laras family's household budget book.
//
// Everything the site shows is computed from this file: the dashboard totals,
// the category budgets, the monthly report and the charts all read the same
// transactions, so every page agrees with every other page. Amounts are whole
// rupiah. Dates are ISO strings; the book's "today" is fixed at 26 November
// 2026 so due-date labels and screenshots stay stable.

export const TODAY = '2026-11-26';
export const HOUSEHOLD = 'Keluarga Laras';
export const MEMBERS = ['Bima', 'Sari', 'Nadia', 'Raka'];

export const CATEGORIES = [
  { id: 'makanan', name: 'Makanan & Minuman', color: '#e07a3f', icon: '🍽' },
  { id: 'dapur', name: 'Belanja Dapur', color: '#7ba05b', icon: '🧺' },
  { id: 'transport', name: 'Transportasi', color: '#4a7fb5', icon: '🚌' },
  { id: 'tagihan', name: 'Tagihan & Utilitas', color: '#8a6bb8', icon: '🧾' },
  { id: 'kesehatan', name: 'Kesehatan', color: '#c94f6d', icon: '💊' },
  { id: 'pendidikan', name: 'Pendidikan', color: '#3f9d8f', icon: '📚' },
  { id: 'hiburan', name: 'Hiburan', color: '#d9a441', icon: '🎬' },
  { id: 'pakaian', name: 'Pakaian', color: '#5b8a72', icon: '👕' },
  { id: 'rumah', name: 'Rumah Tangga', color: '#a06a42', icon: '🏠' },
  { id: 'lain', name: 'Lain-lain', color: '#7d8590', icon: '📦' },
];

export const INCOME_SOURCES = [
  { id: 'gaji', name: 'Gaji' },
  { id: 'usaha', name: 'Usaha Sampingan' },
  { id: 'bonus', name: 'Bonus & THR' },
  { id: 'lainnya', name: 'Pemasukan Lain' },
];

// Monthly spending limits per category, in rupiah.
export const BUDGETS = {
  makanan: 2600000,
  dapur: 3000000,
  transport: 1400000,
  tagihan: 2200000,
  kesehatan: 800000,
  pendidikan: 1800000,
  hiburan: 900000,
  pakaian: 700000,
  rumah: 1200000,
  lain: 600000,
};

// kind: 'in' | 'out'. cat is a category id for 'out', an income source id for 'in'.
export const TRANSACTIONS = [
  // ---- November 2026: income ----
  { id: 't01', date: '2026-11-01', kind: 'in', cat: 'gaji', desc: 'Gaji Bima — PT Cakra Logistik', amount: 12500000, member: 'Bima' },
  { id: 't02', date: '2026-11-01', kind: 'in', cat: 'gaji', desc: 'Gaji Sari — Klinik Sehat Sentosa', amount: 7800000, member: 'Sari' },
  { id: 't03', date: '2026-11-12', kind: 'in', cat: 'usaha', desc: 'Jualan kue kering pesanan kantor', amount: 1450000, member: 'Sari' },
  { id: 't04', date: '2026-11-20', kind: 'in', cat: 'bonus', desc: 'Bonus proyek akhir tahun Bima', amount: 2000000, member: 'Bima' },
  // ---- November 2026: spending ----
  { id: 't05', date: '2026-11-01', kind: 'out', cat: 'tagihan', desc: 'Listrik PLN prabayar 200 kWh', amount: 412000, member: 'Bima' },
  { id: 't06', date: '2026-11-02', kind: 'out', cat: 'dapur', desc: 'Belanja mingguan Pasar Ciputat', amount: 685000, member: 'Sari' },
  { id: 't07', date: '2026-11-02', kind: 'out', cat: 'makanan', desc: 'Makan siang warteg berempat', amount: 96000, member: 'Bima' },
  { id: 't08', date: '2026-11-03', kind: 'out', cat: 'transport', desc: 'Bensin motor Bima 10 liter', amount: 135000, member: 'Bima' },
  { id: 't09', date: '2026-11-03', kind: 'out', cat: 'pendidikan', desc: 'SPP Nadia SDIT Cahaya', amount: 950000, member: 'Sari' },
  { id: 't10', date: '2026-11-04', kind: 'out', cat: 'makanan', desc: 'Kopi & roti bakar sore', amount: 74000, member: 'Sari' },
  { id: 't11', date: '2026-11-05', kind: 'out', cat: 'tagihan', desc: 'Internet rumah 100 Mbps', amount: 355000, member: 'Bima' },
  { id: 't12', date: '2026-11-05', kind: 'out', cat: 'rumah', desc: 'Sabun, deterjen & tisu sebulan', amount: 218000, member: 'Sari' },
  { id: 't13', date: '2026-11-06', kind: 'out', cat: 'dapur', desc: 'Ayam, telur & sayur segar', amount: 342000, member: 'Sari' },
  { id: 't14', date: '2026-11-07', kind: 'out', cat: 'hiburan', desc: 'Nonton bioskop keluarga 4 tiket', amount: 220000, member: 'Bima' },
  { id: 't15', date: '2026-11-08', kind: 'out', cat: 'transport', desc: 'Servis motor + ganti oli', amount: 285000, member: 'Bima' },
  { id: 't16', date: '2026-11-09', kind: 'out', cat: 'makanan', desc: 'Bakso & es teh langganan', amount: 88000, member: 'Nadia' },
  { id: 't17', date: '2026-11-10', kind: 'out', cat: 'tagihan', desc: 'Air PDAM bulan Oktober', amount: 187000, member: 'Sari' },
  { id: 't18', date: '2026-11-10', kind: 'out', cat: 'kesehatan', desc: 'Vitamin anak & obat batuk', amount: 164000, member: 'Sari' },
  { id: 't19', date: '2026-11-11', kind: 'out', cat: 'dapur', desc: 'Beras 20 kg & minyak goreng', amount: 398000, member: 'Bima' },
  { id: 't20', date: '2026-11-12', kind: 'out', cat: 'pendidikan', desc: 'Buku latihan & alat tulis Nadia', amount: 176000, member: 'Sari' },
  { id: 't21', date: '2026-11-13', kind: 'out', cat: 'makanan', desc: 'Pesan antar makan malam Jumat', amount: 152000, member: 'Bima' },
  { id: 't22', date: '2026-11-14', kind: 'out', cat: 'transport', desc: 'KRL & ojek online seminggu', amount: 196000, member: 'Sari' },
  { id: 't23', date: '2026-11-15', kind: 'out', cat: 'tagihan', desc: 'Cicilan motor cicilan ke-14', amount: 1185000, member: 'Bima' },
  { id: 't24', date: '2026-11-15', kind: 'out', cat: 'hiburan', desc: 'Langganan streaming film & musik', amount: 129000, member: 'Bima' },
  { id: 't25', date: '2026-11-16', kind: 'out', cat: 'dapur', desc: 'Belanja mingguan Pasar Ciputat', amount: 712000, member: 'Sari' },
  { id: 't26', date: '2026-11-17', kind: 'out', cat: 'pakaian', desc: 'Seragam baru Nadia & sepatu Raka', amount: 465000, member: 'Sari' },
  { id: 't27', date: '2026-11-18', kind: 'out', cat: 'makanan', desc: 'Sate padang & martabak', amount: 118000, member: 'Bima' },
  { id: 't28', date: '2026-11-19', kind: 'out', cat: 'rumah', desc: 'Perbaikan keran & lampu teras', amount: 240000, member: 'Bima' },
  { id: 't29', date: '2026-11-20', kind: 'out', cat: 'hiburan', desc: 'Tiket taman bermain anak', amount: 310000, member: 'Sari' },
  { id: 't30', date: '2026-11-21', kind: 'out', cat: 'kesehatan', desc: 'Periksa gigi Raka', amount: 275000, member: 'Sari' },
  { id: 't31', date: '2026-11-22', kind: 'out', cat: 'makanan', desc: 'Makan di luar ulang tahun Sari', amount: 486000, member: 'Bima' },
  { id: 't32', date: '2026-11-23', kind: 'out', cat: 'dapur', desc: 'Daging & bumbu rendang', amount: 388000, member: 'Sari' },
  { id: 't33', date: '2026-11-24', kind: 'out', cat: 'transport', desc: 'Bensin & parkir mall', amount: 168000, member: 'Bima' },
  { id: 't34', date: '2026-11-25', kind: 'out', cat: 'lain', desc: 'Kado pernikahan tetangga', amount: 200000, member: 'Sari' },
  { id: 't35', date: '2026-11-25', kind: 'out', cat: 'hiburan', desc: 'Game edukasi Nadia & Raka', amount: 149000, member: 'Bima' },
  { id: 't36', date: '2026-11-26', kind: 'out', cat: 'makanan', desc: 'Sarapan bubur ayam langganan', amount: 64000, member: 'Sari' },
  // ---- October 2026 (last month, for the report) ----
  { id: 't37', date: '2026-10-01', kind: 'in', cat: 'gaji', desc: 'Gaji Bima — PT Cakra Logistik', amount: 12500000, member: 'Bima' },
  { id: 't38', date: '2026-10-01', kind: 'in', cat: 'gaji', desc: 'Gaji Sari — Klinik Sehat Sentosa', amount: 7800000, member: 'Sari' },
  { id: 't39', date: '2026-10-09', kind: 'in', cat: 'usaha', desc: 'Pesanan kue kering arisan RT', amount: 980000, member: 'Sari' },
  { id: 't40', date: '2026-10-03', kind: 'out', cat: 'dapur', desc: 'Belanja mingguan Pasar Ciputat', amount: 640000, member: 'Sari' },
  { id: 't41', date: '2026-10-06', kind: 'out', cat: 'tagihan', desc: 'Listrik PLN prabayar 200 kWh', amount: 405000, member: 'Bima' },
  { id: 't42', date: '2026-10-10', kind: 'out', cat: 'pendidikan', desc: 'SPP Nadia SDIT Cahaya', amount: 950000, member: 'Sari' },
  { id: 't43', date: '2026-10-14', kind: 'out', cat: 'makanan', desc: 'Makan keluarga di rumah makan Padang', amount: 324000, member: 'Bima' },
  { id: 't44', date: '2026-10-18', kind: 'out', cat: 'transport', desc: 'Bensin & servis ringan motor', amount: 260000, member: 'Bima' },
  { id: 't45', date: '2026-10-21', kind: 'out', cat: 'hiburan', desc: 'Piknik keluarga Kebun Raya', amount: 275000, member: 'Sari' },
  { id: 't46', date: '2026-10-24', kind: 'out', cat: 'rumah', desc: 'Cat ulang kamar anak', amount: 520000, member: 'Bima' },
  { id: 't47', date: '2026-10-27', kind: 'out', cat: 'kesehatan', desc: 'Imunisasi Raka di puskesmas', amount: 120000, member: 'Sari' },
  { id: 't48', date: '2026-10-30', kind: 'out', cat: 'dapur', desc: 'Stok beras & lauk akhir bulan', amount: 455000, member: 'Sari' },
  { id: 't49', date: '2026-10-02', kind: 'out', cat: 'makanan', desc: 'Sarapan & bekal anak seminggu', amount: 214000, member: 'Sari' },
  { id: 't50', date: '2026-10-04', kind: 'out', cat: 'tagihan', desc: 'Internet rumah 100 Mbps', amount: 355000, member: 'Bima' },
  { id: 't51', date: '2026-10-05', kind: 'out', cat: 'dapur', desc: 'Ayam, ikan & sayur segar', amount: 386000, member: 'Sari' },
  { id: 't52', date: '2026-10-07', kind: 'out', cat: 'transport', desc: 'Bensin motor & parkir kantor', amount: 172000, member: 'Bima' },
  { id: 't53', date: '2026-10-08', kind: 'out', cat: 'makanan', desc: 'Mie ayam & es jeruk langganan', amount: 92000, member: 'Bima' },
  { id: 't54', date: '2026-10-11', kind: 'out', cat: 'tagihan', desc: 'Air PDAM bulan September', amount: 179000, member: 'Sari' },
  { id: 't55', date: '2026-10-12', kind: 'out', cat: 'pendidikan', desc: 'Les matematika Nadia 4 pertemuan', amount: 400000, member: 'Sari' },
  { id: 't56', date: '2026-10-13', kind: 'out', cat: 'rumah', desc: 'Gas elpiji 12 kg & galon air', amount: 286000, member: 'Bima' },
  { id: 't57', date: '2026-10-15', kind: 'out', cat: 'tagihan', desc: 'Cicilan motor cicilan ke-13', amount: 1185000, member: 'Bima' },
  { id: 't58', date: '2026-10-16', kind: 'out', cat: 'dapur', desc: 'Belanja mingguan Pasar Ciputat', amount: 698000, member: 'Sari' },
  { id: 't59', date: '2026-10-17', kind: 'out', cat: 'makanan', desc: 'Pesan antar makan malam Sabtu', amount: 168000, member: 'Bima' },
  { id: 't60', date: '2026-10-19', kind: 'out', cat: 'pakaian', desc: 'Kemeja kerja Bima & jilbab Sari', amount: 342000, member: 'Sari' },
  { id: 't61', date: '2026-10-20', kind: 'out', cat: 'kesehatan', desc: 'Periksa mata Sari & kacamata baru', amount: 485000, member: 'Sari' },
  { id: 't62', date: '2026-10-22', kind: 'out', cat: 'transport', desc: 'Ganti ban belakang motor', amount: 318000, member: 'Bima' },
  { id: 't63', date: '2026-10-23', kind: 'out', cat: 'dapur', desc: 'Buah & camilan anak seminggu', amount: 264000, member: 'Sari' },
  { id: 't64', date: '2026-10-25', kind: 'out', cat: 'hiburan', desc: 'Nonton bioskop berdua', amount: 140000, member: 'Bima' },
  { id: 't65', date: '2026-10-26', kind: 'out', cat: 'makanan', desc: 'Soto ayam & gorengan sore', amount: 78000, member: 'Nadia' },
  { id: 't66', date: '2026-10-28', kind: 'out', cat: 'lain', desc: 'Sumbangan RT & iuran keamanan', amount: 175000, member: 'Bima' },
  { id: 't67', date: '2026-10-29', kind: 'out', cat: 'pendidikan', desc: 'Tabungan wisata sekolah Nadia', amount: 250000, member: 'Sari' },
  { id: 't68', date: '2026-10-31', kind: 'out', cat: 'makanan', desc: 'Makan malam penutup bulan', amount: 196000, member: 'Bima' },
];

// Recurring bills and scheduled payments. status: 'lunas' | 'menunggu'.
export const BILLS = [
  { id: 'b1', name: 'Listrik PLN prabayar', amount: 412000, due: '2026-12-01', every: 'Bulanan', status: 'menunggu', cat: 'tagihan' },
  { id: 'b2', name: 'Internet rumah 100 Mbps', amount: 355000, due: '2026-12-05', every: 'Bulanan', status: 'menunggu', cat: 'tagihan' },
  { id: 'b3', name: 'Air PDAM', amount: 187000, due: '2026-12-10', every: 'Bulanan', status: 'menunggu', cat: 'tagihan' },
  { id: 'b4', name: 'Cicilan motor (ke-15 dari 24)', amount: 1185000, due: '2026-12-15', every: 'Bulanan', status: 'menunggu', cat: 'tagihan' },
  { id: 'b5', name: 'SPP Nadia SDIT Cahaya', amount: 950000, due: '2026-12-03', every: 'Bulanan', status: 'menunggu', cat: 'pendidikan' },
  { id: 'b6', name: 'BPJS Kesehatan keluarga', amount: 600000, due: '2026-11-28', every: 'Bulanan', status: 'menunggu', cat: 'kesehatan' },
  { id: 'b7', name: 'Arisan RT 04', amount: 300000, due: '2026-11-29', every: 'Bulanan', status: 'menunggu', cat: 'lain' },
  { id: 'b8', name: 'Iuran keamanan & sampah', amount: 75000, due: '2026-11-30', every: 'Bulanan', status: 'menunggu', cat: 'rumah' },
  { id: 'b9', name: 'Listrik PLN prabayar', amount: 412000, due: '2026-11-01', every: 'Bulanan', status: 'lunas', cat: 'tagihan' },
  { id: 'b10', name: 'Internet rumah 100 Mbps', amount: 355000, due: '2026-11-05', every: 'Bulanan', status: 'lunas', cat: 'tagihan' },
  { id: 'b11', name: 'Cicilan motor (ke-14 dari 24)', amount: 1185000, due: '2026-11-15', every: 'Bulanan', status: 'lunas', cat: 'tagihan' },
  { id: 'b12', name: 'Pajak motor tahunan', amount: 385000, due: '2027-02-14', every: 'Tahunan', status: 'menunggu', cat: 'transport' },
];

// Savings goals with what is already set aside.
export const GOALS = [
  { id: 'g1', name: 'Dana Darurat', target: 30000000, saved: 18400000, deadline: '2027-06-30', note: 'Setara 3 bulan pengeluaran rutin' },
  { id: 'g2', name: 'Liburan Keluarga ke Yogyakarta', target: 8000000, saved: 5200000, deadline: '2026-12-24', note: 'Tiket kereta + hotel 3 malam' },
  { id: 'g3', name: 'Tabungan Sekolah Nadia', target: 15000000, saved: 6750000, deadline: '2027-07-01', note: 'Biaya masuk SMP & perlengkapan' },
  { id: 'g4', name: 'Ganti Motor Bima', target: 22000000, saved: 4100000, deadline: '2027-09-01', note: 'Uang muka motor baru' },
];

// Month summaries before October, for the six-month report. October and
// November are computed live from TRANSACTIONS so the report always matches
// the transaction list.
export const MONTH_HISTORY = [
  { month: '2026-06', label: 'Jun', income: 20300000, expense: 10840000 },
  { month: '2026-07', label: 'Jul', income: 20950000, expense: 11420000 },
  { month: '2026-08', label: 'Agu', income: 21300000, expense: 10560000 },
  { month: '2026-09', label: 'Sep', income: 21650000, expense: 11920000 },
];
