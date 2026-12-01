# 🏡 Juragan Kos! (`juragan-kos-sim`)

Game simulasi manajemen kos-kosan & apartemen **2D Cozy Dollhouse / Cutaway** khas Indonesia, dibangun **web & mobile-first (PWA Offline & Capacitor Android-ready)** dengan aset grafis 100% prosedural (Canvas 2D) dan SFX Web Audio API.

---

## ✨ Fitur Utama v1.0

1. **2 Blok Hunian (8 Kamar)**:
   - **Blok A — Kos Melati** (Kamar `101`–`104`, Kamar `101` terbuka sejak awal).
   - **Blok B — Apartemen Anggrek** (Kamar `201`–`204`).
2. **5 Slot Furnitur × 5 Level per Kamar**:
   - *Kasur & Tidur*, *Pendingin Ruang* (Kipas Angin → AC Smart IoT), *Meja Kerja*, *Lemari Pakaian*, dan *Kamar Mandi* (Bak Gayung → Bathtub Spa) — setiap upgrade langsung mengubah visual di dalam kamar.
3. **4 Fasilitas Komersial + Antrean & Manajer**:
   - **Warkop & Kafe Senja**, **Laundry Kilat Wangi**, **Minimarket 24 Jam**, dan **KosFit Gym & Studio** (upgrade *Kapasitas*, *Kecepatan*, *Harga*, & rekrut *Manajer*).
4. **Utilitas Komunitas**:
   - **Gardu Listrik (Watt)** & **Toren Air (Liter)** dengan peringatan visual berkedip jika terjadi *overload*.
5. **AI Penyewa & A* Pathfinding**:
   - 6 tipe karakter khas Indonesia (*Mahasiswa Skripsi*, *Karyawan SCBD*, *Freelancer Desain*, *Barista & Baker*, *Content Creator*, *Startup Engineer*) dengan jadwal harian 24 jam, *speech bubble*, *Satisfaction Index*, dan animasi karakter chibi.
6. **Grup Chat Anak Kos**:
   - Pesan curhat interaktif dengan pilihan balasan yang memberi bonus **Rupiah (Rp)**, **Poin Hati (❤️)**, keakraban, dan kepuasan.
7. **Misi Juragan, Laporan Keuangan & QoL**:
   - 14 misi berjenjang, tukar **30 ❤️ → Rp 450 rb**, siklus siang–senja–malam (`1x / 2x / 4x`) dengan efek lampu malam, *offline earnings* (maks. 4 jam), dan *auto-save* `localStorage`.

---

## 🛠️ Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

### Verifikasi Typecheck, Unit Test & Build Produksi

```bash
npx tsc --noEmit
npm test
npm run build
```

---

## 📱 Cara Install ke HP sebagai Aplikasi (PWA Offline)

### 1. Aktifkan GitHub Pages (Sekali Saja)
Repositori ini sudah dilengkapi workflow otomatis [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):
1. Buka repositori `Scriptz123/juragan-kos-sim` di GitHub.
2. Masuk ke **Settings → Pages**.
3. Pada bagian **Build and deployment → Source**, pilih **GitHub Actions**.
4. Setelah workflow selesai hijau, game langsung dapat diakses di:
   `https://scriptz123.github.io/juragan-kos-sim/`

### 2. Install di HP Android (Chrome)
1. Buka URL GitHub Pages di **Google Chrome** HP.
2. Ketuk menu titik tiga (**⋮**) → pilih **Tambahkan ke Layar Utama (Add to Home screen)** atau **Install App**.
3. Game akan muncul dengan ikon **Juragan Kos!** layar penuh dan bisa dimainkan **offline**!

### 3. Install di iPhone / iPad (Safari)
1. Buka URL GitHub Pages di **Safari**.
2. Ketuk tombol **Share (↑)** → pilih **Add to Home Screen**.

---

## 🤖 Panduan Build Android APK dengan Capacitor

Karena `vite.config.ts` sudah memakai `base: './'` dan `index.html` sudah mendukung `viewport-fit=cover`, proyek ini siap dibungkus menjadi aplikasi Android APK:

```bash
# 1. Build web bundle terlebih dahulu
npm run build

# 2. Install Capacitor & platform Android
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Juragan Kos!" com.scriptz123.juragankos --web-dir dist
npx cap add android

# 3. Sinkronisasi & buka di Android Studio untuk build APK / AAB
npx cap sync android
npx cap open android
```

---

## 🕹️ Kontrol
- **Layar Sentuh (HP/Tablet)**: Geser 1 jari (*pan*), cubit 2 jari (*pinch-to-zoom*), ketuk ruangan/fasilitas/penyewa (*tap-to-select*).
- **Desktop**: Drag mouse (*pan*), scroll wheel (*zoom*), `WASD` / tombol panah, klik objek.
