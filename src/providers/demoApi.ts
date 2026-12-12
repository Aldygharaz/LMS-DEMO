import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "../../server/router";

/**
 * API tiruan untuk demo: semua data tinggal di memori browser, tanpa server.
 * Bentuk tiap jawaban diikat ke tipe router asli. Kalau server berubah dan data ini tidak ikut,
 * `npx tsc -p tsconfig.app.json` langsung gagal, bukan halamannya yang error di depan pengunjung.
 */
type In = inferRouterInputs<AppRouter>;
type Out = inferRouterOutputs<AppRouter>;
type Routes = "siswa" | "guru" | "admin" | "ortu";
type Api<R extends Routes> = {
  [K in keyof Out[R] & string as `${R}.${K}`]: (input: In[R][K & keyof In[R]]) => Out[R][K];
};
type DemoApi = Api<"siswa"> & Api<"guru"> & Api<"admin"> & Api<"ortu">;

type Role = Out["admin"]["listUsers"][number]["role"];
type Hari = Out["guru"]["mySchedule"][number]["hari"];
type Hadir = Out["siswa"]["myPresensi"]["records"][number]["status"];
type Opsi = "A" | "B" | "C" | "D";
type User = { id: number; name: string; email: string; role: Role };
type Kelas = { id: number; nama: string; waliKelasId: number };
type Kmg = { id: number; kelasId: number; mapelId: number; guruId: number };
type Berkas = { nama: string; mime: string; data: string };
type Tugas = { id: number; kmgId: number; judul: string; deskripsi: string | null; deadline: Date; lampiran: Berkas | null };
type Submission = {
  id: number; tugasId: number; siswaId: number; waktuSubmit: Date; isiText: string | null; berkas: Berkas | null;
  nilai: number | null; feedback: string | null; dinilaiPada: Date | null;
};
type Ujian = Omit<Out["guru"]["ujianDetail"]["exam"], "kelasNama" | "mapelNama">;
type Soal = Out["guru"]["ujianDetail"]["questions"][number];
type SesiUjian = Out["siswa"]["startUjian"]["record"];
type Tagihan = Out["siswa"]["myTagihanList"]["rows"][number];
type Pengganti = Omit<Out["admin"]["listKelasPengganti"][number], "kelasNama" | "mapelNama" | "guruNama">;

const HARI_MS = 86_400_000;
const lusa = (n: number) => new Date(Date.now() + n * HARI_MS);
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const hariIni = () => iso(new Date());
let urut = 1000;
const idBaru = () => ++urut;

function ambil<T extends { id: number }>(daftar: T[], id: number): T {
  const x = daftar.find((d) => d.id === id);
  if (!x) throw new Error("Data tidak ditemukan.");
  return x;
}
function hapus<T extends { id: number }>(daftar: T[], id: number) {
  const i = daftar.findIndex((d) => d.id === id);
  if (i >= 0) daftar.splice(i, 1);
  return { success: true as const };
}

// ------------------------------------------------------------------ data

const users: User[] = [
  { id: 1, name: "Admin Sekolah", email: "admin@sekolah.demo", role: "admin" },
  { id: 2, name: "Budi Santoso, S.Pd.", email: "budi@sekolah.demo", role: "guru" },
  { id: 3, name: "Siti Rahma, M.Pd.", email: "siti@sekolah.demo", role: "guru" },
  { id: 4, name: "Agus Wijaya, S.Si.", email: "agus@sekolah.demo", role: "guru" },
  { id: 11, name: "Andi Pratama", email: "andi@sekolah.demo", role: "siswa" },
  { id: 12, name: "Citra Lestari", email: "citra@sekolah.demo", role: "siswa" },
  { id: 13, name: "Dewi Anggraini", email: "dewi@sekolah.demo", role: "siswa" },
  { id: 14, name: "Eko Putra", email: "eko@sekolah.demo", role: "siswa" },
  { id: 15, name: "Fajar Nugroho", email: "fajar@sekolah.demo", role: "siswa" },
  { id: 16, name: "Gita Maharani", email: "gita@sekolah.demo", role: "siswa" },
  { id: 17, name: "Hana Safitri", email: "hana@sekolah.demo", role: "siswa" },
  { id: 21, name: "Hartono Wibowo", email: "hartono@sekolah.demo", role: "orang_tua" },
  { id: 22, name: "Rina Anggraini", email: "rina@sekolah.demo", role: "orang_tua" },
];
const ortuLinks = [
  { id: 1, orangTuaId: 21, siswaId: 11 },
  { id: 2, orangTuaId: 21, siswaId: 12 },
  { id: 3, orangTuaId: 22, siswaId: 13 },
];
const kelas: Kelas[] = [
  { id: 1, nama: "10 IPA 1", waliKelasId: 2 },
  { id: 2, nama: "10 IPA 2", waliKelasId: 3 },
];
const anggota = [11, 12, 13, 14, 15].map((siswaId) => ({ kelasId: 1, siswaId })).concat([16, 17].map((siswaId) => ({ kelasId: 2, siswaId })));
const mapel = [
  { id: 1, nama: "Matematika" },
  { id: 2, nama: "Fisika" },
  { id: 3, nama: "Bahasa Inggris" },
];
const kmg: Kmg[] = [
  { id: 1, kelasId: 1, mapelId: 1, guruId: 2 },
  { id: 2, kelasId: 1, mapelId: 2, guruId: 3 },
  { id: 3, kelasId: 1, mapelId: 3, guruId: 4 },
  { id: 4, kelasId: 2, mapelId: 1, guruId: 2 },
  { id: 5, kelasId: 2, mapelId: 2, guruId: 3 },
];
const jadwal: { id: number; kmgId: number; hari: Hari; jamMulai: string; jamSelesai: string }[] = [
  { id: 1, kmgId: 1, hari: "Senin", jamMulai: "07:00", jamSelesai: "08:30" },
  { id: 2, kmgId: 2, hari: "Senin", jamMulai: "08:30", jamSelesai: "10:00" },
  { id: 3, kmgId: 3, hari: "Selasa", jamMulai: "07:00", jamSelesai: "08:30" },
  { id: 4, kmgId: 4, hari: "Selasa", jamMulai: "08:30", jamSelesai: "10:00" },
  { id: 5, kmgId: 1, hari: "Rabu", jamMulai: "10:15", jamSelesai: "11:45" },
  { id: 6, kmgId: 2, hari: "Kamis", jamMulai: "07:00", jamSelesai: "08:30" },
  { id: 7, kmgId: 5, hari: "Kamis", jamMulai: "08:30", jamSelesai: "10:00" },
  { id: 8, kmgId: 3, hari: "Jumat", jamMulai: "08:30", jamSelesai: "10:00" },
];
const tugas: Tugas[] = [
  { id: 1, kmgId: 1, judul: "Latihan Persamaan Kuadrat", deskripsi: "Kerjakan soal 1 sampai 10 di halaman 45. Tulis langkahnya, bukan hanya hasilnya.", deadline: lusa(1), lampiran: null },
  { id: 2, kmgId: 2, judul: "Laporan Praktikum Bandul", deskripsi: "Catat waktu ayunan untuk tiga panjang tali, lalu bandingkan.", deadline: lusa(5), lampiran: null },
  { id: 3, kmgId: 3, judul: "Short Essay: My Hometown", deskripsi: "150 sampai 200 kata.", deadline: lusa(3), lampiran: null },
  { id: 4, kmgId: 1, judul: "Kuis Eksponen", deskripsi: "Lima soal singkat dari Bab 1.", deadline: lusa(-6), lampiran: null },
  { id: 5, kmgId: 2, judul: "Soal Gerak Lurus", deskripsi: null, deadline: lusa(-3), lampiran: null },
  { id: 6, kmgId: 4, judul: "Latihan Persamaan Kuadrat", deskripsi: "Soal 1 sampai 8 di halaman 45.", deadline: lusa(2), lampiran: null },
];
const kirim = (id: number, tugasId: number, siswaId: number, hari: number, isiText: string, nilai: number | null, feedback: string | null): Submission => ({
  id, tugasId, siswaId, waktuSubmit: lusa(hari), isiText, berkas: null, nilai, feedback, dinilaiPada: nilai === null ? null : lusa(hari + 1),
});
const submissions: Submission[] = [
  kirim(1, 4, 11, -7, "Jawaban 1 sampai 5.", 88, "Rapi. Cek lagi tanda minus di nomor 4."),
  kirim(2, 5, 11, -4, "Kecepatan rata-rata 12 m/s.", null, null),
  kirim(3, 4, 12, -7, "Semua nomor selesai.", 92, "Sangat baik."),
  kirim(4, 4, 13, -5, "Nomor 1 sampai 4.", 70, "Terlambat, dan nomor 5 belum dijawab."),
  kirim(5, 4, 14, -7, "Semua nomor selesai.", null, null),
  kirim(6, 1, 12, -1, "Langkah lengkap di bawah.", null, null),
  kirim(7, 5, 12, -4, "Jarak tempuh 240 m.", 85, null),
];
const materi = [
  { id: 1, kmgId: 1, judul: "Bab 1: Eksponen dan Logaritma", deskripsi: "Ringkasan rumus dan contoh soal.", createdAt: lusa(-12) },
  { id: 2, kmgId: 1, judul: "Bab 2: Persamaan Kuadrat", deskripsi: null, createdAt: lusa(-4) },
  { id: 3, kmgId: 2, judul: "Gerak Lurus Beraturan", deskripsi: "Pengantar dan grafik jarak terhadap waktu.", createdAt: lusa(-9) },
].map((m) => ({ ...m, linkUrl: null as string | null, berkas: teks(m.judul) as Berkas | null }));
function teks(judul: string): Berkas {
  return { nama: `${judul.replace(/[^\w]+/g, "-").toLowerCase()}.txt`, mime: "text/plain", data: btoa(`${judul}\n\nBerkas contoh dari demo.`) };
}

const ujian: Ujian[] = [
  { id: 1, kelasMapelGuruId: 1, judul: "Ujian Tengah Semester Matematika", deskripsi: "Lima soal pilihan ganda.", kategori: "PTS_UTS", durasiMenit: 30, kkm: 75, tanggalMulai: iso(lusa(-1)), tanggalSelesai: iso(lusa(7)), acakSoal: false, tampilkanHasil: true },
  { id: 2, kelasMapelGuruId: 2, judul: "Kuis Fisika: Gerak Lurus", deskripsi: null, kategori: "Kuis_Harian", durasiMenit: 15, kkm: 70, tanggalMulai: iso(lusa(-8)), tanggalSelesai: iso(lusa(3)), acakSoal: false, tampilkanHasil: true },
];
const buatSoal = (id: number, ujianId: number, nomorUrut: number, pertanyaan: string, p: [string, string, string, string], kunciJawaban: Opsi, pembahasan: string): Soal => ({
  id, ujianId, nomorUrut, pertanyaan, pilihanA: p[0], pilihanB: p[1], pilihanC: p[2], pilihanD: p[3], kunciJawaban, pembahasan, poin: 20, createdAt: lusa(-10),
});
const soal: Soal[] = [
  buatSoal(1, 1, 1, "Berapa hasil dari 2³ × 2²?", ["16", "32", "64", "10"], "B", "Pangkatnya dijumlahkan: 2⁵ = 32."),
  buatSoal(2, 1, 2, "Akar-akar dari x² - 5x + 6 = 0 adalah…", ["1 dan 6", "2 dan 3", "-2 dan -3", "-1 dan 6"], "B", "x² - 5x + 6 = (x - 2)(x - 3)."),
  buatSoal(3, 1, 3, "Nilai dari log 1000 adalah…", ["2", "10", "3", "100"], "C", "10³ = 1000."),
  buatSoal(4, 1, 4, "Jika 3x - 7 = 11, maka x adalah…", ["6", "4", "18", "5"], "A", "3x = 18, jadi x = 6."),
  buatSoal(5, 1, 5, "Gradien garis y = -2x + 5 adalah…", ["5", "2", "-5", "-2"], "D", "Gradien adalah angka di depan x."),
  buatSoal(6, 2, 1, "Mobil menempuh 120 km dalam 2 jam. Berapa kecepatannya?", ["60 km/jam", "240 km/jam", "30 km/jam", "120 km/jam"], "A", "120 dibagi 2."),
  buatSoal(7, 2, 2, "Pada gerak lurus beraturan, yang tetap adalah…", ["Jarak", "Percepatan", "Kecepatan", "Waktu"], "C", "Beraturan berarti kecepatannya tetap."),
  buatSoal(8, 2, 3, "Satuan kecepatan dalam SI adalah…", ["km/jam", "m/s", "m/s²", "cm/s"], "B", "Meter per sekon."),
];
const sesiBaru = (id: number, ujianId: number, siswaId: number): SesiUjian => ({
  id, ujianId, siswaId, status: "sedang_mengerjakan", waktuMulai: new Date(), waktuSelesai: null, nilai: null, totalBenar: 0, totalSalah: 0, jawabanJson: null, pelanggaranTab: 0, createdAt: new Date(),
});
const selesai = (id: number, ujianId: number, siswaId: number, jawaban: Record<string, Opsi>): SesiUjian => ({
  ...sesiBaru(id, ujianId, siswaId), ...periksa(ujianId, jawaban), status: "selesai", waktuMulai: lusa(-2), waktuSelesai: lusa(-2), jawabanJson: JSON.stringify(jawaban),
});
function periksa(ujianId: number, jawaban: Record<string, string>) {
  const qs = soal.filter((q) => q.ujianId === ujianId);
  const benar = qs.filter((q) => jawaban[String(q.nomorUrut)] === q.kunciJawaban);
  const maks = qs.reduce((n, q) => n + q.poin, 0);
  return {
    nilai: maks ? Math.round((benar.reduce((n, q) => n + q.poin, 0) / maks) * 100) : 0,
    totalBenar: benar.length,
    totalSalah: qs.length - benar.length,
  };
}
const sesi: SesiUjian[] = [
  selesai(1, 2, 11, { 1: "A", 2: "C", 3: "B" }),
  selesai(2, 1, 12, { 1: "B", 2: "B", 3: "C", 4: "A", 5: "A" }),
  selesai(3, 1, 13, { 1: "B", 2: "A", 3: "C", 4: "A", 5: "A" }),
];

const presensi: { id: number; kmgId: number; siswaId: number; tanggal: string; status: Hadir; catatan: string | null }[] = [];
for (let h = 0; h <= 14; h++) {
  const d = lusa(-h);
  if (d.getDay() === 0 || d.getDay() === 6) continue;
  for (const a of anggota) {
    const k = kmg.find((x) => x.kelasId === a.kelasId && x.id % 2 === h % 2) ?? kmg[0];
    const status: Hadir = a.siswaId === 14 && h === 3 ? "alpa" : a.siswaId === 11 && h === 6 ? "izin" : a.siswaId === 13 && h === 2 ? "sakit" : "hadir";
    presensi.push({ id: idBaru(), kmgId: k.id, siswaId: a.siswaId, tanggal: iso(d), status, catatan: status === "izin" ? "Acara keluarga" : null });
  }
}

const bulanIni = new Date().getMonth() + 1;
const tahunIni = new Date().getFullYear();
const buatTagihan = (id: number, siswaId: number, ubah: Partial<Tagihan>): Tagihan => ({
  id, siswaId, kategori: "SPP", judul: `SPP bulan ${bulanIni}/${tahunIni}`, nominal: 350_000, bulan: bulanIni, tahun: tahunIni, jatuhTempo: iso(lusa(10)),
  status: "belum_bayar", tanggalBayar: null, metodeBayar: null, nomorTransaksi: null, catatan: null, createdAt: lusa(-10), ...ubah,
});
const lunas: Partial<Tagihan> = { status: "lunas", tanggalBayar: iso(lusa(-5)), metodeBayar: "Transfer Bank", nomorTransaksi: "DEMO-0001" };
const tagihan: Tagihan[] = [
  buatTagihan(1, 11, {}),
  buatTagihan(2, 11, { ...lunas, kategori: "Seragam_Buku", judul: "Buku paket semester ganjil", nominal: 425_000, bulan: null }),
  buatTagihan(3, 12, { status: "menunggu_verifikasi", metodeBayar: "Transfer Bank" }),
  buatTagihan(4, 13, { ...lunas, nomorTransaksi: "DEMO-0002" }),
  buatTagihan(5, 14, {}),
  buatTagihan(6, 16, { ...lunas, nomorTransaksi: "DEMO-0003" }),
];

const pengumuman: Out["admin"]["listPengumuman"] = [
  { id: 1, judul: "Ujian Tengah Semester dimulai", konten: "Ujian dikerjakan di menu Ujian. Jawaban tersimpan di perangkat, jadi aman kalau koneksi terputus.", kategori: "Ujian", targetRole: "semua", authorNama: "Admin Sekolah", pinned: true, createdAt: lusa(-1) },
  { id: 2, judul: "Pembagian rapor", konten: "Orang tua siswa kelas 10 diundang hari Sabtu pukul 09.00.", kategori: "Akademik", targetRole: "orang_tua", authorNama: "Admin Sekolah", pinned: false, createdAt: lusa(-4) },
  { id: 3, judul: "Lomba sains antar kelas", konten: "Pendaftaran lewat wali kelas sampai akhir pekan ini.", kategori: "Kegiatan", targetRole: "semua", authorNama: "Siti Rahma, M.Pd.", pinned: false, createdAt: lusa(-6) },
];
const hariLibur: Out["admin"]["listHariLibur"] = [
  { id: 1, tanggal: iso(lusa(20)), nama: "Libur sekolah", keterangan: "Rapat guru satu hari penuh", tipe: "sekolah", createdAt: lusa(-10) },
];
const pengganti: Pengganti[] = [
  { id: 1, kelasMapelGuruId: 1, tanggalAsli: iso(lusa(2)), tanggalPengganti: iso(lusa(4)), jamMulai: "13:00", jamSelesai: "14:30", ruang: "Ruang 10A", alasan: "Guru mengikuti pelatihan", status: "dijadwalkan" },
];

// ------------------------------------------------------------------ sesi pengunjung

const simpan = (kunci: string, nilai: unknown) => {
  try {
    sessionStorage.setItem(kunci, JSON.stringify(nilai));
  } catch {
    // Penyimpanan diblokir browser: demo tetap jalan, hanya tidak tahan muat ulang.
  }
};
const baca = <T,>(kunci: string): T | null => {
  try {
    return JSON.parse(sessionStorage.getItem(kunci) ?? "null") as T | null;
  } catch {
    return null;
  }
};
const KUNCI_USER = "lms_demo_user";
const KUNCI_SESI = "lms_demo_ujian";

// Muat ulang halaman di tengah ujian tidak boleh mengeluarkan siswa atau mengulang waktunya.
let aktif: User | null = users.find((u) => u.id === baca<number>(KUNCI_USER)) ?? null;
for (const s of baca<SesiUjian[]>(KUNCI_SESI) ?? []) {
  const tanggal = (d: Date | null) => (d ? new Date(d) : null);
  sesi.push({ ...s, waktuMulai: tanggal(s.waktuMulai), waktuSelesai: tanggal(s.waktuSelesai), createdAt: new Date(s.createdAt) });
}
const simpanSesi = () => simpan(KUNCI_SESI, sesi.filter((s) => s.id > 1000));

const pengguna = (role: Role): User => (aktif?.role === role ? aktif : users.find((u) => u.role === role)!);
const siswaAktif = () => pengguna("siswa").id;
const guruAktif = () => pengguna("guru").id;

// ------------------------------------------------------------------ gabungan data

const nama = (id: number) => ambil(users, id).name;
const info = (kmgId: number) => {
  const k = ambil(kmg, kmgId);
  return { kelasId: k.kelasId, kelasNama: ambil(kelas, k.kelasId).nama, mapelNama: ambil(mapel, k.mapelId).nama, guruNama: nama(k.guruId) };
};
const kelasMapel = (kmgId: number) => {
  const { kelasNama, mapelNama } = info(kmgId);
  return { kelasNama, mapelNama };
};
const namaLengkap = (kmgId: number) => ({ ...kelasMapel(kmgId), guruNama: info(kmgId).guruNama });
const siswaKelas = (kelasId: number) => anggota.filter((a) => a.kelasId === kelasId).map((a) => ambil(users, a.siswaId));
const kelasSiswa = (siswaId: number) => kelas.filter((k) => anggota.some((a) => a.kelasId === k.id && a.siswaId === siswaId));
const kmgSiswa = (siswaId: number) => kmg.filter((k) => kelasSiswa(siswaId).some((x) => x.id === k.kelasId));
const orang = ({ id, name, email }: User) => ({ id, name, email });
const terlambat = (s: Submission) => s.waktuSubmit > ambil(tugas, s.tugasId).deadline;
const ringkasKirim = (s: Submission) => ({ id: s.id, waktuSubmit: s.waktuSubmit, isiText: s.isiText, fileNama: s.berkas?.nama ?? null, terlambat: terlambat(s) });
const ringkasNilai = (s?: Submission) => (s && s.nilai !== null ? { nilai: s.nilai, feedback: s.feedback } : null);
const rata = (n: number[]) => (n.length ? Math.round(n.reduce((a, b) => a + b, 0) / n.length) : null);
const predikat = (n: number) => (n >= 88 ? "A" : n >= 75 ? "B" : n >= 60 ? "C" : "D");
const jadwalUntuk = (cocok: (k: Kmg) => boolean) =>
  jadwal.filter((j) => cocok(ambil(kmg, j.kmgId))).map((j) => ({ id: j.id, hari: j.hari, jamMulai: j.jamMulai, jamSelesai: j.jamSelesai, ...namaLengkap(j.kmgId) }));
const daftarPengganti = (cocok: (k: Kmg) => boolean) =>
  pengganti.filter((p) => cocok(ambil(kmg, p.kelasMapelGuruId))).map((p) => ({ ...p, ...namaLengkap(p.kelasMapelGuruId) }));
const unduh = (b: Berkas | null | undefined) => {
  if (!b) throw new Error("Berkas tidak ada.");
  return { fileNama: b.nama, fileMime: b.mime, dataBase64: b.data };
};
const untukPeran = (role: Role) => pengumuman.filter((p) => p.targetRole === "semua" || p.targetRole === role);

function ringkasanSiswa(siswaId: number): Out["siswa"]["dashboard"] {
  const ids = kmgSiswa(siswaId).map((k) => k.id);
  const milik = submissions.filter((s) => s.siswaId === siswaId);
  return {
    kelasList: kelasSiswa(siswaId).map(({ id, nama }) => ({ id, nama })),
    tugasList: tugas
      .filter((t) => ids.includes(t.kmgId))
      .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
      .map((t) => {
        const s = milik.find((x) => x.tugasId === t.id);
        return { id: t.id, judul: t.judul, deskripsi: t.deskripsi, deadline: t.deadline, hasLampiran: !!t.lampiran, ...namaLengkap(t.kmgId), submission: s ? ringkasKirim(s) : null, nilai: ringkasNilai(s) };
      }),
    jadwalList: jadwalUntuk((k) => ids.includes(k.id)),
    nilaiTerbaru: milik.flatMap((s) => {
      const t = ambil(tugas, s.tugasId);
      return s.nilai === null ? [] : [{ tugasId: t.id, judul: t.judul, mapelNama: info(t.kmgId).mapelNama, nilai: s.nilai, feedback: s.feedback, updatedAt: s.dinilaiPada ?? s.waktuSubmit }];
    }),
  };
}

function nilaiSiswa(siswaId: number): Out["siswa"]["myGrades"] {
  return submissions.flatMap((s) => {
    if (s.siswaId !== siswaId || s.nilai === null) return [];
    const t = ambil(tugas, s.tugasId);
    return [{ nilaiId: s.id, nilai: s.nilai, feedback: s.feedback, updatedAt: s.dinilaiPada ?? s.waktuSubmit, judul: t.judul, deadline: t.deadline, ...namaLengkap(t.kmgId) }];
  });
}

function presensiSiswa(siswaId: number): Out["siswa"]["myPresensi"] {
  const records = presensi
    .filter((p) => p.siswaId === siswaId)
    .map((p) => ({ id: p.id, tanggal: p.tanggal, status: p.status, catatan: p.catatan, mapelNama: info(p.kmgId).mapelNama, guruNama: info(p.kmgId).guruNama }));
  const n = (s: Hadir) => records.filter((r) => r.status === s).length;
  const total = records.length;
  return {
    stats: { totalHadir: n("hadir"), totalIzin: n("izin"), totalSakit: n("sakit"), totalAlpa: n("alpa"), total, persentaseHadir: total ? Math.round((n("hadir") / total) * 100) : 100 },
    records,
  };
}

function ujianSiswa(siswaId: number): Out["siswa"]["myUjianList"] {
  const ids = kmgSiswa(siswaId).map((k) => k.id);
  return ujian
    .filter((u) => ids.includes(u.kelasMapelGuruId))
    .map((u) => {
      const s = sesi.find((x) => x.ujianId === u.id && x.siswaId === siswaId);
      const nilai = s?.nilai ?? null;
      return {
        ...u, ...namaLengkap(u.kelasMapelGuruId), status: s?.status ?? "belum_mulai", nilai, totalBenar: s?.totalBenar ?? 0, totalSalah: s?.totalSalah ?? 0,
        waktuSelesai: s?.waktuSelesai ?? null, isTuntas: nilai !== null && nilai >= u.kkm,
      };
    });
}

function rapor(siswaId: number): Out["siswa"]["myOfficialRapor"] {
  const u = ambil(users, siswaId);
  const k = kelasSiswa(siswaId)[0];
  const { stats } = presensiSiswa(siswaId);
  const ujianSelesai = sesi.filter((s) => s.siswaId === siswaId && s.nilai !== null);
  return {
    student: {
      id: u.id, name: u.name, email: u.email, nisn: `00${u.id + 8392019}`, nis: `${tahunIni}${String(u.id).padStart(4, "0")}`,
      kelasNama: k?.nama ?? "-", waliKelasNama: k ? nama(k.waliKelasId) : "-", semester: "Ganjil (1)", tahunAjaran: `${tahunIni}/${tahunIni + 1}`, fase: "Fase E",
    },
    mapelList: kmgSiswa(siswaId).map((x) => {
      const { mapelNama, guruNama } = info(x.id);
      const angka = [
        ...submissions.filter((s) => s.siswaId === siswaId && ambil(tugas, s.tugasId).kmgId === x.id && s.nilai !== null).map((s) => s.nilai!),
        ...ujianSelesai.filter((s) => ambil(ujian, s.ujianId).kelasMapelGuruId === x.id).map((s) => s.nilai!),
      ];
      const nilaiAkhir = rata(angka) ?? 80;
      const p = predikat(nilaiAkhir);
      return {
        mapelNama, guruNama, kkm: 75, nilaiAkhir, predikat: p,
        capaianKompetensi: p === "A" || p === "B" ? "Sudah mencapai target pembelajaran semester ini." : "Perlu latihan tambahan di beberapa bab.",
      };
    }),
    presensiSummary: { hadir: stats.totalHadir, sakit: stats.totalSakit, izin: stats.totalIzin, alpa: stats.totalAlpa, totalHari: stats.total },
    avgCbt: rata(ujianSelesai.map((s) => s.nilai!)),
  };
}

function jumlahTagihan(rows: Tagihan[]) {
  const pilih = (s: Tagihan["status"]) => rows.filter((r) => r.status === s);
  const total = (r: Tagihan[]) => r.reduce((n, x) => n + x.nominal, 0);
  return {
    totalNominal: total(rows), lunasNominal: total(pilih("lunas")), menunggakNominal: total(pilih("belum_bayar")), verifikasiNominal: total(pilih("menunggu_verifikasi")),
    countLunas: pilih("lunas").length, countBelum: pilih("belum_bayar").length, countMenunggu: pilih("menunggu_verifikasi").length,
  };
}

// ------------------------------------------------------------------ endpoint

const ok = { success: true as const };
const akun = ({ id, name, email, role }: User) => ({ id, name, email, role });
const rinciTugas = (t: Tugas) => ({ id: t.id, judul: t.judul, deskripsi: t.deskripsi, deadline: t.deadline, hasLampiran: !!t.lampiran, lampiranNama: t.lampiran?.nama ?? null });

export const schoolAuth = {
  me: () => (aktif ? akun(aktif) : null),
  login: ({ email }: In["schoolAuth"]["login"]): Out["schoolAuth"]["login"] => {
    const u = users.find((x) => x.email === email.toLowerCase().trim());
    if (!u) throw new Error("Email ini tidak ada di demo. Pilih salah satu akun demo.");
    aktif = u;
    simpan(KUNCI_USER, u.id);
    return akun(u);
  },
  logout: () => {
    aktif = null;
    simpan(KUNCI_USER, null);
    return { success: true };
  },
};

export const demoApi: DemoApi = {
  // --- siswa
  "siswa.dashboard": () => ringkasanSiswa(siswaAktif()),
  "siswa.myGrades": () => nilaiSiswa(siswaAktif()),
  "siswa.submitTugas": ({ tugasId, isiText, file }) => {
    const siswaId = siswaAktif();
    const lama = submissions.find((s) => s.tugasId === tugasId && s.siswaId === siswaId);
    const isi = { waktuSubmit: new Date(), isiText: isiText?.trim() || null, berkas: file ? { nama: file.nama, mime: file.mime, data: file.dataBase64 } : null };
    if (lama) {
      Object.assign(lama, isi);
      return { id: lama.id, resubmitted: true };
    }
    const id = idBaru();
    submissions.push({ id, tugasId, siswaId, ...isi, nilai: null, feedback: null, dinilaiPada: null });
    return { id, resubmitted: false };
  },
  "siswa.downloadLampiran": ({ tugasId }) => unduh(ambil(tugas, tugasId).lampiran),
  "siswa.downloadOwnFile": ({ tugasId }) => unduh(submissions.find((s) => s.tugasId === tugasId && s.siswaId === siswaAktif())?.berkas),
  "siswa.listMateri": () => {
    const ids = kmgSiswa(siswaAktif()).map((k) => k.id);
    return materi
      .filter((m) => ids.includes(m.kmgId))
      .map((m) => ({ id: m.id, judul: m.judul, deskripsi: m.deskripsi, fileNama: m.berkas?.nama ?? null, linkUrl: m.linkUrl, createdAt: m.createdAt, mapelNama: info(m.kmgId).mapelNama, guruNama: info(m.kmgId).guruNama }));
  },
  "siswa.downloadMateriFile": ({ materiId }) => unduh(ambil(materi, materiId).berkas),
  "siswa.myPresensi": () => presensiSiswa(siswaAktif()),
  "siswa.listPengumuman": () => untukPeran("siswa"),
  "siswa.listHariLibur": () => [...hariLibur],
  "siswa.myKelasPengganti": () => daftarPengganti((k) => kmgSiswa(siswaAktif()).includes(k)),
  "siswa.myTagihanList": () => {
    const rows = tagihan.filter((t) => t.siswaId === siswaAktif());
    return { rows, summary: jumlahTagihan(rows) };
  },
  "siswa.myUjianList": () => ujianSiswa(siswaAktif()),
  "siswa.startUjian": ({ ujianId }) => {
    const siswaId = siswaAktif();
    const u = ambil(ujian, ujianId);
    let s = sesi.find((x) => x.ujianId === ujianId && x.siswaId === siswaId);
    if (s?.status === "selesai") throw new Error("Anda sudah menyelesaikan ujian ini.");
    if (!s) {
      s = sesiBaru(idBaru() + Date.now(), ujianId, siswaId);
      sesi.push(s);
      simpanSesi();
    }
    const lewat = Math.floor((Date.now() - (s.waktuMulai?.getTime() ?? Date.now())) / 1000);
    return {
      exam: { id: u.id, judul: u.judul, durasiMenit: u.durasiMenit, kkm: u.kkm, acakSoal: u.acakSoal, ...kelasMapel(u.kelasMapelGuruId) },
      record: s,
      questions: soal
        .filter((q) => q.ujianId === ujianId)
        .map(({ id, nomorUrut, pertanyaan, pilihanA, pilihanB, pilihanC, pilihanD, poin }) => ({ id, nomorUrut, pertanyaan, pilihanA, pilihanB, pilihanC, pilihanD, poin })),
      remainingSeconds: Math.max(0, u.durasiMenit * 60 - lewat),
      savedAnswers: {},
    };
  },
  "siswa.submitJawabanUjian": ({ ujianId, jawaban }) => {
    const s = sesi.find((x) => x.ujianId === ujianId && x.siswaId === siswaAktif());
    if (!s) throw new Error("Ujian belum dimulai.");
    const hasil = periksa(ujianId, jawaban);
    Object.assign(s, hasil, { status: "selesai", waktuSelesai: new Date(), jawabanJson: JSON.stringify(jawaban) });
    simpanSesi();
    return { ...ok, ...hasil, totalSoal: hasil.totalBenar + hasil.totalSalah };
  },
  "siswa.ujianReviewDetail": ({ ujianId }) => {
    const u = ambil(ujian, ujianId);
    const s = sesi.find((x) => x.ujianId === ujianId && x.siswaId === siswaAktif());
    if (s?.status !== "selesai") throw new Error("Hasil ujian belum ada.");
    const jawaban = JSON.parse(s.jawabanJson ?? "{}") as Record<string, string>;
    return {
      exam: { id: u.id, judul: u.judul, deskripsi: u.deskripsi, kkm: u.kkm, tampilkanHasil: u.tampilkanHasil, ...kelasMapel(u.kelasMapelGuruId) },
      record: s,
      questions: soal
        .filter((q) => q.ujianId === ujianId)
        .map((q) => ({
          id: q.id, nomorUrut: q.nomorUrut, pertanyaan: q.pertanyaan, pilihanA: q.pilihanA, pilihanB: q.pilihanB, pilihanC: q.pilihanC, pilihanD: q.pilihanD,
          kunciJawaban: q.kunciJawaban, pembahasan: q.pembahasan, poin: q.poin,
          studentChoice: jawaban[String(q.nomorUrut)] ?? null, isCorrect: jawaban[String(q.nomorUrut)] === q.kunciJawaban,
        })),
    };
  },
  "siswa.reportTabViolation": ({ ujianId }) => {
    const s = sesi.find((x) => x.ujianId === ujianId && x.siswaId === siswaAktif());
    if (s) s.pelanggaranTab++;
    simpanSesi();
    return ok;
  },
  "siswa.myOfficialRapor": () => rapor(siswaAktif()),

  // --- orang tua
  "ortu.myChildren": () => ortuLinks.filter((l) => l.orangTuaId === pengguna("orang_tua").id).map((l) => ({ id: l.siswaId, name: nama(l.siswaId) })),
  "ortu.childDashboard": ({ siswaId }) => ringkasanSiswa(siswaId),
  "ortu.childGrades": ({ siswaId }) => nilaiSiswa(siswaId),
  "ortu.childPresensi": ({ siswaId }) => presensiSiswa(siswaId),
  "ortu.childKelasPengganti": ({ siswaId }) => daftarPengganti((k) => kmgSiswa(siswaId).includes(k)),
  "ortu.childUjianList": ({ siswaId }) => ujianSiswa(siswaId),
  "ortu.childOfficialRapor": ({ siswaId }) => rapor(siswaId),
  "ortu.childTagihanList": ({ siswaId }) => {
    const rows = tagihan.filter((t) => t.siswaId === siswaId);
    return { rows, summary: jumlahTagihan(rows) };
  },
  "ortu.submitBuktiBayar": ({ tagihanId, metodeBayar, catatan }) => {
    Object.assign(ambil(tagihan, tagihanId), { status: "menunggu_verifikasi", metodeBayar, catatan: catatan ?? null });
    return ok;
  },
  "ortu.listPengumuman": () => untukPeran("orang_tua"),
  "ortu.listHariLibur": () => [...hariLibur],

  // --- guru
  "guru.myAssignments": () => {
    const milik = kmg.filter((k) => k.guruId === guruAktif());
    return {
      assignments: milik.map((k) => {
        const t = tugas.filter((x) => x.kmgId === k.id);
        return {
          id: k.id, kelasId: k.kelasId, ...kelasMapel(k.id), jumlahSiswa: siswaKelas(k.kelasId).length, jumlahTugas: t.length,
          belumDinilai: submissions.filter((s) => s.nilai === null && t.some((x) => x.id === s.tugasId)).length,
        };
      }),
      upcoming: tugas
        .filter((t) => milik.some((k) => k.id === t.kmgId) && t.deadline > new Date())
        .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
        .map((t) => ({ id: t.id, judul: t.judul, deadline: t.deadline, ...kelasMapel(t.kmgId) })),
    };
  },
  "guru.myKelasMapel": () => kmg.filter((k) => k.guruId === guruAktif()).map((k) => ({ id: k.id, kelasId: k.kelasId, ...kelasMapel(k.id) })),
  "guru.mySchedule": () => jadwalUntuk((k) => k.guruId === guruAktif()),
  "guru.kelasMapelDetail": ({ kmgId }) => {
    const k = ambil(kmg, kmgId);
    const siswa = siswaKelas(k.kelasId);
    return {
      kmg: { id: k.id, kelasId: k.kelasId, ...kelasMapel(k.id) },
      siswaList: siswa.map(orang),
      tugasList: tugas
        .filter((t) => t.kmgId === kmgId)
        .map((t) => {
          const s = submissions.filter((x) => x.tugasId === t.id);
          return { ...rinciTugas(t), jumlahSubmit: s.length, belumDinilai: s.filter((x) => x.nilai === null).length, totalSiswa: siswa.length };
        }),
      jadwalList: jadwal.filter((j) => j.kmgId === kmgId).map((j) => ({ id: j.id, kelasMapelGuruId: j.kmgId, hari: j.hari, jamMulai: j.jamMulai, jamSelesai: j.jamSelesai })),
    };
  },
  "guru.createTugas": ({ kmgId, judul, deadline, deskripsi, lampiran }) => {
    const id = idBaru();
    tugas.push({ id, kmgId, judul, deskripsi: deskripsi || null, deadline, lampiran: lampiran ? { nama: lampiran.nama, mime: "application/octet-stream", data: lampiran.dataBase64 } : null });
    return { id };
  },
  "guru.updateTugas": ({ id, judul, deadline, deskripsi, lampiran }) => {
    const t = Object.assign(ambil(tugas, id), { judul, deadline, deskripsi: deskripsi || null });
    if (lampiran) t.lampiran = { nama: lampiran.nama, mime: "application/octet-stream", data: lampiran.dataBase64 };
    return ok;
  },
  "guru.deleteTugas": ({ id }) => {
    for (const s of submissions.filter((x) => x.tugasId === id)) hapus(submissions, s.id);
    return hapus(tugas, id);
  },
  "guru.tugasSubmissions": ({ tugasId }) => {
    const t = ambil(tugas, tugasId);
    return {
      tugas: rinciTugas(t),
      ...kelasMapel(t.kmgId),
      items: siswaKelas(ambil(kmg, t.kmgId).kelasId).map((u) => {
        const s = submissions.find((x) => x.tugasId === tugasId && x.siswaId === u.id);
        return { siswaId: u.id, siswaNama: u.name, submission: s ? ringkasKirim(s) : null, nilai: ringkasNilai(s) };
      }),
    };
  },
  "guru.gradeSubmission": ({ submissionId, nilai, feedback }) => {
    Object.assign(ambil(submissions, submissionId), { nilai, feedback: feedback || null, dinilaiPada: new Date() });
    return ok;
  },
  "guru.downloadLampiran": ({ tugasId }) => unduh(ambil(tugas, tugasId).lampiran),
  "guru.downloadSubmissionFile": ({ submissionId }) => unduh(ambil(submissions, submissionId).berkas),
  "guru.listMateri": ({ kmgId }) =>
    materi
      .filter((m) => m.kmgId === kmgId)
      .map((m) => ({ id: m.id, judul: m.judul, deskripsi: m.deskripsi, fileNama: m.berkas?.nama ?? null, fileMime: m.berkas?.mime ?? null, linkUrl: m.linkUrl, createdAt: m.createdAt, hasFile: !!m.berkas })),
  "guru.createMateri": ({ kmgId, judul, deskripsi, linkUrl, file }) => {
    const id = idBaru();
    materi.unshift({ id, kmgId, judul, deskripsi: deskripsi || null, linkUrl: linkUrl || null, createdAt: new Date(), berkas: file ? { nama: file.nama, mime: file.mime, data: file.dataBase64 } : null });
    return { id };
  },
  "guru.updateMateri": ({ id, judul, deskripsi, linkUrl }) => {
    Object.assign(ambil(materi, id), { judul, deskripsi: deskripsi || null, linkUrl: linkUrl || null });
    return ok;
  },
  "guru.deleteMateri": ({ id }) => hapus(materi, id),
  "guru.downloadMateriFile": ({ materiId }) => unduh(ambil(materi, materiId).berkas),
  "guru.getPresensi": ({ kmgId, tanggal = hariIni() }) => ({
    ...kelasMapel(kmgId),
    tanggal,
    items: siswaKelas(ambil(kmg, kmgId).kelasId).map((u) => {
      const p = presensi.find((x) => x.kmgId === kmgId && x.siswaId === u.id && x.tanggal === tanggal);
      return { siswaId: u.id, siswaNama: u.name, status: p?.status ?? "hadir", catatan: p?.catatan ?? null, isSaved: !!p };
    }),
  }),
  "guru.savePresensi": ({ kmgId, tanggal, records }) => {
    for (const r of records) {
      const p = presensi.find((x) => x.kmgId === kmgId && x.siswaId === r.siswaId && x.tanggal === tanggal);
      if (p) Object.assign(p, { status: r.status, catatan: r.catatan || null });
      else presensi.unshift({ id: idBaru(), kmgId, siswaId: r.siswaId, tanggal, status: r.status, catatan: r.catatan || null });
    }
    return ok;
  },
  "guru.rekapNilaiKelas": ({ kmgId }) => {
    const daftar = tugas.filter((t) => t.kmgId === kmgId);
    const baris = siswaKelas(ambil(kmg, kmgId).kelasId).map((u) => {
      const tasks = daftar.map((t) => {
        const s = submissions.find((x) => x.tugasId === t.id && x.siswaId === u.id);
        return { tugasId: t.id, nilai: s?.nilai ?? null, terlambat: s ? terlambat(s) : false, submitted: !!s };
      });
      const rataRata = rata(tasks.flatMap((t) => (t.nilai === null ? [] : [t.nilai])));
      return { siswaId: u.id, siswaNama: u.name, siswaEmail: u.email, tasks, rataRata, predikat: rataRata === null ? "-" : predikat(rataRata), isTuntas: (rataRata ?? 0) >= 75 };
    });
    const nilai = baris.flatMap((b) => (b.rataRata === null ? [] : [b.rataRata]));
    const tuntasCount = baris.filter((b) => b.isTuntas).length;
    return {
      ...kelasMapel(kmgId),
      tugasList: daftar.map(({ id, judul, deadline }) => ({ id, judul, deadline })),
      rows: baris.map((b) => ({ ...b, rank: b.rataRata === null ? null : nilai.filter((n) => n > b.rataRata!).length + 1 })),
      stats: {
        highestScore: nilai.length ? Math.max(...nilai) : null, lowestScore: nilai.length ? Math.min(...nilai) : null, classAverage: rata(nilai),
        passRate: nilai.length ? Math.round((tuntasCount / nilai.length) * 100) : 0, tuntasCount, totalSiswa: baris.length,
      },
    };
  },
  "guru.waliKelasInfo": () => {
    const k = kelas.find((x) => x.waliKelasId === guruAktif());
    if (!k) return null;
    const siswa = siswaKelas(k.id);
    return {
      kelas: { id: k.id, nama: k.nama },
      totalSiswa: siswa.length,
      students: siswa.map((u) => ({
        siswaId: u.id, siswaNama: u.name, siswaEmail: u.email,
        parents: ortuLinks.filter((l) => l.siswaId === u.id).map((l) => ({ ortuNama: nama(l.orangTuaId), ortuEmail: ambil(users, l.orangTuaId).email })),
      })),
    };
  },
  "guru.listHariLibur": () => [...hariLibur],
  "guru.myKelasPengganti": () => daftarPengganti((k) => k.guruId === guruAktif()),
  "guru.createKelasPengganti": ({ ruang, alasan, ...p }) => {
    const id = idBaru();
    pengganti.unshift({ ...p, id, ruang: ruang || null, alasan: alasan || null, status: "dijadwalkan" });
    return { id };
  },
  "guru.updateKelasPengganti": (ubah) => {
    Object.assign(ambil(pengganti, ubah.id), ubah);
    return ok;
  },
  "guru.deleteKelasPengganti": ({ id }) => hapus(pengganti, id),
  "guru.listUjian": () =>
    ujian
      .filter((u) => ambil(kmg, u.kelasMapelGuruId).guruId === guruAktif())
      .map((u) => {
        const s = sesi.filter((x) => x.ujianId === u.id && x.status === "selesai");
        return { ...u, createdAt: lusa(-10), ...kelasMapel(u.kelasMapelGuruId), totalSoal: soal.filter((q) => q.ujianId === u.id).length, totalSelesai: s.length, rataRataNilai: rata(s.map((x) => x.nilai ?? 0)) };
      }),
  "guru.createUjian": ({ kmgId, judul, kategori, durasiMenit, tanggalMulai, tanggalSelesai, deskripsi, kkm = 75, acakSoal = false, tampilkanHasil = true }) => {
    const id = idBaru();
    ujian.unshift({ id, kelasMapelGuruId: kmgId, judul, kategori, durasiMenit, tanggalMulai, tanggalSelesai, deskripsi: deskripsi || null, kkm, acakSoal, tampilkanHasil });
    return { id };
  },
  "guru.deleteUjian": ({ ujianId }) => hapus(ujian, ujianId),
  "guru.ujianDetail": ({ ujianId }) => {
    const u = ambil(ujian, ujianId);
    return { exam: { ...u, ...kelasMapel(u.kelasMapelGuruId) }, questions: soal.filter((q) => q.ujianId === ujianId) };
  },
  "guru.saveSoalUjian": ({ ujianId, questions }) => {
    for (const q of soal.filter((x) => x.ujianId === ujianId)) hapus(soal, q.id);
    questions.forEach((q, i) => soal.push({ ...q, id: idBaru(), ujianId, nomorUrut: i + 1, pembahasan: q.pembahasan || null, poin: q.poin ?? 20, createdAt: new Date() }));
    return { ...ok, count: questions.length };
  },
  "guru.listPesertaUjian": ({ ujianId }) => {
    const u = ambil(ujian, ujianId);
    const kelasId = ambil(kmg, u.kelasMapelGuruId).kelasId;
    const rows = siswaKelas(kelasId).map((x) => {
      const s = sesi.find((y) => y.ujianId === ujianId && y.siswaId === x.id);
      const nilai = s?.nilai ?? null;
      return {
        siswaId: x.id, siswaNama: x.name, siswaEmail: x.email, status: s?.status ?? ("belum_mulai" as const), nilai, totalBenar: s?.totalBenar ?? 0, totalSalah: s?.totalSalah ?? 0,
        pelanggaranTab: s?.pelanggaranTab ?? 0, waktuMulai: s?.waktuMulai ?? null, waktuSelesai: s?.waktuSelesai ?? null, isTuntas: nilai !== null && nilai >= u.kkm,
      };
    });
    const n = rows.flatMap((r) => (r.nilai === null ? [] : [r.nilai]));
    const tuntasCount = rows.filter((r) => r.isTuntas).length;
    return {
      exam: { id: u.id, kmgId: u.kelasMapelGuruId, judul: u.judul, kkm: u.kkm, kelasId, ...kelasMapel(u.kelasMapelGuruId) },
      rows,
      stats: { totalSiswa: rows.length, totalSelesai: n.length, rataRata: rata(n), nilaiTertinggi: n.length ? Math.max(...n) : null, nilaiTerendah: n.length ? Math.min(...n) : null, tuntasCount, tuntasRate: n.length ? Math.round((tuntasCount / n.length) * 100) : 0 },
    };
  },

  // --- admin
  "admin.stats": () => {
    const n = (r: Role) => users.filter((u) => u.role === r).length;
    return { kelasCount: kelas.length, mapelCount: mapel.length, tugasCount: tugas.length, guruCount: n("guru"), siswaCount: n("siswa"), ortuCount: n("orang_tua") };
  },
  "admin.listUsers": ({ role }) => users.filter((u) => u.role === role).map(akun),
  "admin.createUser": ({ name, email, role }) => {
    const id = idBaru();
    users.push({ id, name, email, role });
    return { id };
  },
  "admin.listKelas": () => kelas.map((k) => ({ ...k, jumlahSiswa: siswaKelas(k.id).length, waliNama: nama(k.waliKelasId), createdAt: lusa(-120) })),
  "admin.createKelas": (k) => {
    const id = idBaru();
    kelas.push({ id, ...k });
    return { id };
  },
  "admin.kelasDetail": ({ kelasId }) => {
    const k = ambil(kelas, kelasId);
    const pengampu = kmg.filter((x) => x.kelasId === kelasId);
    return {
      kelas: { ...k, waliNama: nama(k.waliKelasId) },
      siswaList: siswaKelas(kelasId).map(orang),
      pengampu: pengampu.map((x) => ({ id: x.id, mapelId: x.mapelId, mapelNama: info(x.id).mapelNama, guruId: x.guruId, guruNama: nama(x.guruId) })),
      jadwalList: jadwal
        .filter((j) => pengampu.some((x) => x.id === j.kmgId))
        .map((j) => ({ id: j.id, kelasMapelGuruId: j.kmgId, hari: j.hari, jamMulai: j.jamMulai, jamSelesai: j.jamSelesai, mapelNama: info(j.kmgId).mapelNama, guruNama: info(j.kmgId).guruNama })),
    };
  },
  "admin.listSiswaNotInKelas": ({ kelasId }) => users.filter((u) => u.role === "siswa" && !anggota.some((a) => a.kelasId === kelasId && a.siswaId === u.id)).map(orang),
  "admin.addSiswaToKelas": (a) => {
    anggota.push(a);
    return ok;
  },
  "admin.removeSiswaFromKelas": ({ kelasId, siswaId }) => {
    const i = anggota.findIndex((a) => a.kelasId === kelasId && a.siswaId === siswaId);
    if (i >= 0) anggota.splice(i, 1);
    return ok;
  },
  "admin.assignGuru": ({ kelasId, mapelId, guruId }) => {
    const lama = kmg.find((k) => k.kelasId === kelasId && k.mapelId === mapelId);
    if (lama) {
      lama.guruId = guruId;
      return { id: lama.id, replaced: true };
    }
    const id = idBaru();
    kmg.push({ id, kelasId, mapelId, guruId });
    return { id, replaced: false };
  },
  "admin.removePengampu": ({ id }) => {
    if ([tugas, jadwal, materi].some((d) => (d as { kmgId: number }[]).some((x) => x.kmgId === id)) || ujian.some((u) => u.kelasMapelGuruId === id))
      throw new Error("Guru ini masih punya jadwal, tugas, atau ujian di kelas ini.");
    return hapus(kmg, id);
  },
  "admin.addJadwal": ({ kelasMapelGuruId, ...j }) => {
    const id = idBaru();
    jadwal.push({ id, kmgId: kelasMapelGuruId, ...j });
    return { id };
  },
  "admin.removeJadwal": ({ id }) => hapus(jadwal, id),
  "admin.listMapel": () => [...mapel],
  "admin.createMapel": ({ nama }) => {
    const id = idBaru();
    mapel.push({ id, nama });
    return { id };
  },
  "admin.listOrtuLinks": () => ortuLinks.map((l) => ({ ...l, ortuNama: nama(l.orangTuaId), siswaNama: nama(l.siswaId) })),
  "admin.linkOrtuSiswa": (l) => {
    ortuLinks.push({ id: idBaru(), ...l });
    return ok;
  },
  "admin.unlinkOrtuSiswa": ({ id }) => hapus(ortuLinks, id),
  "admin.listPengumuman": () => [...pengumuman],
  "admin.createPengumuman": ({ pinned = false, ...p }) => {
    const id = idBaru();
    pengumuman.unshift({ ...p, id, pinned, authorNama: pengguna("admin").name, createdAt: new Date() });
    return { id };
  },
  "admin.deletePengumuman": ({ id }) => hapus(pengumuman, id),
  "admin.listHariLibur": () => [...hariLibur],
  "admin.createHariLibur": ({ tanggal, nama, keterangan, tipe = "sekolah" }) => {
    const id = idBaru();
    hariLibur.push({ id, tanggal, nama, keterangan: keterangan || null, tipe, createdAt: new Date() });
    return { id };
  },
  "admin.deleteHariLibur": ({ id }) => hapus(hariLibur, id),
  "admin.listKelasPengganti": () => daftarPengganti(() => true),
  "admin.presensiOverview": ({ tanggal = hariIni() }) => {
    const rows = presensi
      .filter((p) => p.tanggal === tanggal)
      .map((p) => ({ id: p.id, tanggal: p.tanggal, status: p.status, catatan: p.catatan, siswaNama: nama(p.siswaId), ...kelasMapel(p.kmgId) }));
    const n = (s: Hadir) => rows.filter((r) => r.status === s).length;
    return { tanggal, summary: { totalHadir: n("hadir"), totalSakit: n("sakit"), totalIzin: n("izin"), totalAlpa: n("alpa"), total: rows.length }, rows };
  },
  "admin.rekapKeuangan": () => {
    const j = jumlahTagihan(tagihan);
    return { ...j, countTotal: tagihan.length, kolektibilitas: j.totalNominal ? Math.round((j.lunasNominal / j.totalNominal) * 100) : 0 };
  },
  "admin.listTagihan": (f) =>
    tagihan
      .filter(
        (t) =>
          (!f?.status || f.status === "semua" || t.status === f.status) &&
          (!f?.kategori || f.kategori === "semua" || t.kategori === f.kategori) &&
          (!f?.bulan || t.bulan === f.bulan) &&
          (!f?.tahun || t.tahun === f.tahun) &&
          (!f?.kelasId || kelasSiswa(t.siswaId).some((k) => k.id === f.kelasId)),
      )
      .map((t) => ({ ...t, siswaNama: nama(t.siswaId), siswaEmail: ambil(users, t.siswaId).email, kelasNama: kelasSiswa(t.siswaId)[0]?.nama ?? null })),
  "admin.createTagihan": ({ siswaId, kategori, judul, nominal, tahun, jatuhTempo, bulan, catatan }) => {
    const id = idBaru();
    tagihan.unshift(buatTagihan(id, siswaId, { kategori, judul, nominal, tahun, jatuhTempo, bulan: bulan ?? null, catatan: catatan || null, createdAt: new Date() }));
    return { id };
  },
  "admin.batchGenerateSPP": ({ bulan, tahun, nominal, jatuhTempo, kelasId }) => {
    const target = users.filter((u) => u.role === "siswa" && (!kelasId || kelasSiswa(u.id).some((k) => k.id === kelasId)));
    const baru = target.filter((u) => !tagihan.some((t) => t.siswaId === u.id && t.kategori === "SPP" && t.bulan === bulan && t.tahun === tahun));
    for (const u of baru) tagihan.unshift(buatTagihan(idBaru(), u.id, { judul: `SPP bulan ${bulan}/${tahun}`, bulan, tahun, nominal, jatuhTempo, createdAt: new Date() }));
    return { totalTarget: target.length, generated: baru.length, skippedExisting: target.length - baru.length };
  },
  "admin.updateStatusTagihan": ({ id, status, metodeBayar, tanggalBayar, catatan }) => {
    const t = ambil(tagihan, id);
    Object.assign(t, { status, metodeBayar: metodeBayar ?? t.metodeBayar, catatan: catatan ?? t.catatan, tanggalBayar: status === "lunas" ? (tanggalBayar ?? hariIni()) : null });
    if (status === "lunas") t.nomorTransaksi ??= `DEMO-${id}`;
    return ok;
  },
  "admin.deleteTagihan": ({ id }) => hapus(tagihan, id),
};
