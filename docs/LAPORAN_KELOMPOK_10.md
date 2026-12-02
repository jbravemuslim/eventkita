# Laporan Proyek Kelompok 10 — EventKita

## 1. Identitas Proyek

| Item | Keterangan |
|---|---|
| **Judul** | Implementasi Platform PaaS untuk Sistem Tiket Event & Seminar Sekolah |
| **Nama produk** | EventKita |
| **Konteks** | Panitia acara sekolah (pentas seni, turnamen olahraga, seminar) membutuhkan platform pendaftaran peserta dan pembuatan e-ticket/QR code secara otomatis. |
| **Tech stack** | CapRover / Dokploy + Next.js + NestJS + PostgreSQL + Mailer (Nodemailer) |
| **Repository** | `https://github.com/jbravemuslim/eventkita` |
| **Deployment demo** | CapRover di VM Proxmox VE, diakses lewat Cloudflare Named Tunnel |
| **Domain** | `https://jehanbrave.my.id` — aktif, NS Cloudflare `keaton.ns.cloudflare.com` / `marge.ns.cloudflare.com` |

### Anggota Kelompok

| No | Nama | NIM | Peran |
|---|---|---|---|
| 1 | (isi nama anggota) | (isi NIM) | Ketua / Backend |
| 2 | (isi nama anggota) | (isi NIM) | Frontend |
| 3 | (isi nama anggota) | (isi NIM) | Deployment / Dokumentasi |

> Isi tabel anggota sesuai data kelompok sebelum laporan dikumpulkan.

---

## 2. Latar Belakang

Panitia acara sekolah biasanya mengelola pendaftaran peserta secara manual:
menggunakan formulir kertas, spreadsheet, atau pesan chat. Cara ini rawan
terjadi duplikasi data, kuota tiket yang tidak terkontrol, rekap pembayaran yang
tidak rapi, dan antrean check-in yang lambat.

EventKita dibuat sebagai platform PaaS untuk membantu panitia sekolah mengelola
acara seperti pentas seni, turnamen olahraga, seminar, dan workshop. Peserta
dapat mendaftar, memilih tiket, mengunggah bukti pembayaran, lalu menerima
e-ticket berisi QR code. Panitia dapat memverifikasi pembayaran dan melakukan
check-in peserta dengan memindai QR code.

---

## 3. Tujuan

1. Menyediakan platform pendaftaran peserta acara sekolah yang terpusat.
2. Mengotomatiskan pembuatan e-ticket dan QR code setelah peserta melakukan
   pemesanan.
3. Membantu panitia mengelola kuota tiket, verifikasi pembayaran, dan check-in.
4. Menerapkan deployment PaaS menggunakan CapRover/Dokploy di VM Proxmox.
5. Mengintegrasikan mailer untuk mengirim e-ticket ke email peserta.

---

## 4. Ruang Lingkup dan Fitur

### 4.1 Fitur Peserta

- Registrasi dan login peserta.
- Melihat daftar acara sekolah yang sedang dibuka.
- Melihat detail acara, jadwal, lokasi, dan jenis tiket.
- Checkout tiket dengan pembatasan kuota dan maksimal tiket per order.
- Melihat status pesanan dan tiket.
- Menerima e-ticket berisi QR code melalui email.
- Melihat e-ticket dan QR code di halaman tiket.
- Melihat riwayat pesanan dan tiket di dashboard peserta.

### 4.2 Fitur Panitia/Admin

- Login admin dan staff.
- Melihat acara dan jenis tiket yang tersedia.
- Melihat pesanan masuk.
- Memverifikasi atau menolak pembayaran.
- Melihat daftar peserta dan tiket.
- Melakukan check-in peserta dengan kode tiket/QR.

### 4.3 Data Demo Bertema Sekolah

Seed aplikasi membuat empat acara sekolah:

1. Pentas Seni & Kreativitas Siswa 2026.
2. Turnamen Futsal Antar Kelas 2027.
3. Seminar Pendidikan & Literasi Digital 2027.
4. Workshop Ekstrakurikuler & Kepemimpinan Siswa 2027.

Event demo lama diubah menjadi `DRAFT` agar tidak tampil di halaman publik.

---

## 5. Arsitektur Sistem

```text
┌─────────────────────┐
│ Browser / Peserta   │
│ (HTTPS)             │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐        ┌──────────────────────┐
│ Cloudflare Named    │        │ Cloudflare Quick     │
│ Tunnel (utama)      │        │ Tunnel (fallback)    │
│ jehanbrave.my.id    │        │ *.trycloudflare.com  │
└──────────┬──────────┘        └──────────┬───────────┘
           │                              │
           └──────────────┬───────────────┘
                          ▼
                ┌─────────────────────┐
                │ Next.js Web         │
                │ (CapRover service)  │
                │ - landing page      │
                │ - dashboard         │
                │ - proxy /api        │
                └──────────┬──────────┘
                           │ internal network
                           ▼
                ┌─────────────────────┐
                │ NestJS API          │
                │ (CapRover service)  │
                │ - auth              │
                │ - event & order     │
                │ - payment           │
                │ - ticket & QR       │
                │ - check-in          │
                └───────┬────────┬────┘
                        │        │
                        ▼        ▼
              ┌──────────────┐  ┌─────────────────────┐
              │ PostgreSQL 16│  │ SMTP Mail Server    │
              │ (CapRover)   │  │ mail.nahejbrave...  │
              └──────────────┘  └─────────────────────┘
```

### Komponen

| Komponen | Teknologi | Fungsi |
|---|---|---|
| Web | Next.js 16 App Router | UI peserta, panitia, landing page, proxy `/api` |
| API | NestJS 11 + Prisma 6 | Autentikasi, acara, pesanan, pembayaran, tiket, QR, check-in |
| Database | PostgreSQL 16 | Data user, acara, tiket, pesanan, email log |
| Mailer | Nodemailer | Mengirim e-ticket dan QR code ke email peserta |
| QR | `qrcode` | Membuat QR code dari token tiket |
| PaaS | CapRover | Menjalankan service web, API, dan database |
| Tunnel | Cloudflare Named Tunnel `proxmox` + Quick Tunnel fallback | Akses HTTPS domain tetap; Quick Tunnel untuk cadangan demo |

---

## 6. Alur Demo

1. Buka halaman publik EventKita.
2. Peserta memilih acara sekolah, misalnya **Pentas Seni & Kreativitas Siswa 2026**.
3. Peserta memilih jenis tiket dan jumlah tiket.
4. Peserta login atau mendaftar akun.
5. Peserta membuat pesanan; sistem melakukan reservasi kuota dan membuat tiket
   dengan kode unik serta QR token.
6. Sistem mengirim email e-ticket berisi QR code ke email peserta.
7. Peserta melakukan pembayaran sesuai instruksi panitia.
8. Admin/staff membuka panel panitia, memeriksa pesanan, lalu menyetujui
   pembayaran.
9. Status tiket berubah menjadi aktif.
10. Panitia membuka panel check-in, memasukkan kode tiket/QR peserta, dan
    sistem mencatat kehadiran.

---

## 7. Deployment PaaS

### 7.1 Lingkungan Demo

| Item | Nilai |
|---|---|
| Hypervisor | Proxmox VE |
| VM | Ubuntu, IP `192.168.17.128` |
| PaaS | CapRover `http://192.168.17.128:3000` |
| Service | `eventkita-web`, `eventkita-api`, `eventkita-db` |
| Akses publik | Cloudflare Named Tunnel `proxmox` (domain tetap) |
| URL demo | `https://jehanbrave.my.id` |
| URL fallback | `https://july-cruise-reviews-asks.trycloudflare.com` (Quick Tunnel, sementara) |

> Domain `jehanbrave.my.id` sudah aktif di Cloudflare dan mengarah ke Named
> Tunnel `proxmox` → `https://127.0.0.1:443` (CapRover nginx). Quick Tunnel
> tetap aktif sebagai fallback demo; URL-nya dapat berubah setelah restart.

### 7.2 Alasan Menggunakan CapRover

CapRover dipilih karena:

- Merupakan PaaS self-hosted yang sesuai dengan opsi tugas.
- Sudah berjalan di VM Proxmox dan menyediakan dashboard deployment.
- Mendukung service web, API, dan PostgreSQL dalam satu cluster.
- Mempercepat demo karena aplikasi sudah berjalan di lingkungan tersebut.

Dokploy tetap tersedia sebagai metode alternatif/migrasi di repository
(`docs/DOKPLOY_DEPLOY.md`) dan menjadi target migrasi berikutnya.

### 7.3 Konfigurasi Penting

- `APP_ORIGIN` dan `WEB_ORIGIN` diarahkan ke `https://jehanbrave.my.id`.
- `COOKIE_SECURE=true` karena aplikasi diakses lewat HTTPS.
- Domain publik diterminasi TLS di Cloudflare, lalu diteruskan ke CapRover
  melalui Named Tunnel `proxmox` dengan `noTLSVerify: true` dan HTTP Host
  header origin `eventkita.jehanbravemuslim.com`.
- `API_INTERNAL_URL` di web diarahkan ke service API CapRover:
  `http://srv-captain--eventkita-api:4000`.
- Database menggunakan PostgreSQL 16 di dalam CapRover.
- Migrasi Prisma dan seed dijalankan manual di container API CapRover;
  untuk deployment baru jalankan `npm run db:deploy` sebelum seed. Langkah
  lengkap ada di README.

---

## 8. Integrasi Mailer

- Library: **Nodemailer**.
- SMTP: `mail.nahejbrave.my.id`, port `465`, SSL.
- Mailbox pengirim: `eventkita@nahejbrave.my.id`.
- Email e-ticket berisi:
  - Nama acara, tanggal, lokasi, jenis tiket.
  - Kode tiket dan nomor pesanan.
  - QR code sebagai attachment dengan `cid:qr-ticket`.
  - Tautan ke halaman tiket online.
- Setiap pengiriman dicatat di tabel `EmailLog` dengan status `SENT` atau
  `FAILED`.
- Email dikirim saat pesanan dibuat; tiket akan aktif setelah pembayaran
  diverifikasi panitia.

---

## 9. Akun Demo

| Role | Email | Password | Keterangan |
|---|---|---|---|
| Admin | `admin@eventkita.local` | `<password-admin-demo>` | Akses penuh dashboard |
| Staff | `staff@eventkita.local` | `<password-staff-demo>` | Verifikasi dan check-in |
| Peserta | `eventkita@nahejbrave.my.id` | `<password-peserta-demo>` | Akun peserta demo di environment lab |

Password demo tidak disimpan di repo publik; diberikan terpisah saat presentasi.

> Password mailbox `eventkita@nahejbrave.my.id` berbeda dari password akun
> aplikasi dan tidak dicantumkan di laporan. Password mailbox disimpan sebagai
> environment variable di CapRover; jika perlu membuka webmail, reset password
> mailbox melalui panel DirectAdmin.

---

## 10. Hasil Pengujian

| No | Pengujian | Hasil | Catatan |
|---|---|---|---|
| 1 | Health check API | **Berhasil** | `GET /api/health` -> HTTP 200, `{"status":"ok","database":"up"}` |
| 2 | Landing page publik | **Berhasil** | HTTP 200, empat acara sekolah tampil |
| 3 | API daftar acara sekolah | **Berhasil** | 4 event `PUBLISHED`; 4 event demo lama `DRAFT` |
| 4 | Login admin/staff | **Berhasil** | Admin dan staff login HTTP 200; staff dapat membaca daftar pesanan |
| 5 | Registrasi/login peserta | **Berhasil** | Registrasi HTTP 201; login peserta HTTP 200 dan cookie sesi aktif |
| 6 | Checkout tiket | **Berhasil** | Order `EVT-1XV8FUAV`, 1 tiket, total Rp25.000 |
| 7 | Email e-ticket | **Berhasil** | `EmailLog` = `SENT`; email ditemukan di IMAP dengan lampiran `e-ticket-TKT-P6OAB9QSCI.png` |
| 8 | QR code tiket | **Berhasil** | Endpoint mengembalikan PNG 480x480; akses tanpa login 401 |
| 9 | Verifikasi pembayaran | **Berhasil** | Order menjadi `PAID`; tiket menjadi `ACTIVE` |
| 10 | Check-in peserta | **Berhasil** | Tiket menjadi `USED`; check-in tercatat; percobaan ulang 409 |

Pengujian awal dilakukan pada URL Quick Tunnel aktif, commit `4afb0ed`, dan
pipeline run `46815740643`. Data uji: order `EVT-1XV8FUAV`, tiket
`TKT-P6OAB9QSCI`, event **Pentas Seni & Kreativitas Siswa 2026**.
Link e-ticket pada email saat itu mengarah ke URL Quick Tunnel
`https://july-cruise-reviews-asks.trycloudflare.com/tickets/TKT-P6OAB9QSCI`.

### 10.1 Pengujian domain tetap

Pengujian dilakukan pada 2 Desember 2026 melalui `https://jehanbrave.my.id`
dengan commit aplikasi `fd98c2f` dan Named Tunnel `proxmox`.

| No | Pengujian | Hasil | Catatan |
|---|---|---|---|
| 1 | NS/zone Cloudflare | **Berhasil** | `jehanbrave.my.id` memakai `keaton.ns.cloudflare.com` dan `marge.ns.cloudflare.com`; zone aktif |
| 2 | Landing page HTTPS | **Berhasil** | `GET https://jehanbrave.my.id/` → HTTP 200 |
| 3 | API health | **Berhasil** | `GET /api/health` → HTTP 200, `{"status":"ok","database":"up"}` |
| 4 | Login + cookie | **Berhasil** | Staff/peserta login 200; cookie `eventkita_session` domain `jehanbrave.my.id`, `Secure` |
| 5 | Checkout tiket | **Berhasil** | Order `EVT-WBNLZSMT`, tiket `TKT-YJ5VELJG8A`, total Rp25.000 |
| 6 | Email e-ticket | **Berhasil** | Email di IMAP berisi link `https://jehanbrave.my.id/tickets/TKT-YJ5VELJG8A` |
| 7 | QR code | **Berhasil** | `GET /api/tickets/TKT-YJ5VELJG8A/qr.png` → 200 `image/png`, 480×480 |
| 8 | Verifikasi pembayaran | **Berhasil** | Order menjadi `PAID`; tiket menjadi `ACTIVE` |
| 9 | Check-in | **Berhasil** | Tiket menjadi `USED`; percobaan check-in ulang → HTTP 409 |

### 10.2 Bukti Pipeline CI/CD

| Item | Nilai |
|---|---|
| Workflow | `.github/workflows/deploy.yml` |
| Runner | self-hosted `localhost`, label `eventkita` |
| Commit uji | `4afb0ed` - `fix: return ticket QR as binary PNG` |
| GitHub Actions run | `46815740643` - API, web, dan smoke test sukses |
| Run fitur awal | `46813772383` - commit `bc8a7f5` juga sukses |
| Image aktif | `img-captain-eventkita-api:13`, `img-captain-eventkita-web:9` |
| Bukti | GitHub Actions hijau + build log CapRover + smoke test HTTP 200 |

Pipeline berjalan karena `git push` ke `main` memicu self-hosted runner di VM
Proxmox. Runner mendeploy API lalu web lewat CapRover API, kemudian menguji
halaman publik dan endpoint health. Ini memenuhi kriteria CI/CD, bukan deploy
manual.

---

## 11. Kendala dan Catatan

1. **Domain tetap sudah aktif.** `jehanbrave.my.id` memakai NS Cloudflare dan
   Named Tunnel `proxmox`; akses publik tidak lagi bergantung pada URL acak.
2. **Quick Tunnel hanya fallback.** URL `*.trycloudflare.com` tetap aktif
   sebagai cadangan demo dan dapat berubah setelah restart; link e-ticket baru
   memakai domain tetap.
3. **SMTP.** Mailer sudah diarahkan ke mail server yang aktif; kredensial
   disimpan di environment CapRover, bukan di repository.
4. **Seed demo.** Seed membuat data contoh dan mengubah event demo lama menjadi
   `DRAFT`. Jangan menjalankan seed ulang setelah data production nyata diisi.
5. **Password demo.** Ganti password admin, staff, peserta, dan mailbox sebelum
   digunakan di lingkungan nyata.
6. **QR endpoint.** Sebelum perbaikan, endpoint mengembalikan JSON Buffer.
   Sudah diperbaiki menjadi PNG pada commit `4afb0ed` dan diuji ulang:
   `200 image/png`, 480x480, akses tanpa login `401`.
7. **Migrasi/seed manual.** Pipeline CapRover belum menjalankan migrasi atau
   seed otomatis. Untuk deployment baru, jalankan `npm run db:deploy` lalu seed
   di container API. Ini bisa dijadikan peningkatan pipeline berikutnya.

---

## 12. Kesimpulan

EventKita memenuhi kebutuhan tugas Kelompok 10 sebagai platform PaaS untuk
sistem tiket event dan seminar sekolah. Aplikasi menyediakan pendaftaran
peserta, pengelolaan acara, checkout tiket, verifikasi pembayaran, e-ticket
dengan QR code, integrasi mailer, dan check-in panitia. Deployment demo
berjalan di CapRover pada VM Proxmox, dapat diakses publik melalui domain tetap
`https://jehanbrave.my.id` (Cloudflare Named Tunnel), dan sudah memiliki
pipeline CI/CD: `git push` memicu self-hosted runner GitHub Actions untuk
build/redeploy API dan web. Dokploy tetap menjadi alternatif/migrasi berikutnya.

---

## 13. Lampiran

- [`README.md`](../README.md) — gambaran proyek, akun demo, dan cara menjalankan.
- [`docs/CAPROVER_DEPLOY.md`](CAPROVER_DEPLOY.md) — deployment CapRover,
  Named Tunnel domain tetap, dan Quick Tunnel fallback.
- [`docs/DOKPLOY_DEPLOY.md`](DOKPLOY_DEPLOY.md) — deployment Dokploy.
- [`docker-compose.dokploy.yml`](../docker-compose.dokploy.yml) — konfigurasi
  Compose untuk Dokploy.
- [`apps/api/prisma/seed.ts`](../apps/api/prisma/seed.ts) — data demo sekolah.
- [`apps/api/src/modules/mailer/mailer.service.ts`](../apps/api/src/modules/mailer/mailer.service.ts)
  — integrasi Nodemailer dan template e-ticket.

## Lampiran B — Checklist Screenshot Lengkap

Gunakan tabel ini sebagai daftar capture. Kolom **Prioritas** membantu memilih
screenshot minimum jika waktu terbatas. Simpan file asli di
`docs/screenshots/` dengan nama berurutan, misalnya `01-proxmox-node.png`.

### B.1 Status Kesesuaian Kriteria

| Kriteria | Status saat ini | Bukti yang harus diambil |
|---|---|---|
| 1. PaaS Platform | **Terpenuhi** — CapRover berjalan di VM Proxmox | Node Proxmox, VM, CapRover apps, service running |
| 2. CI/CD Pipeline | **Terpenuhi** - `.github/workflows/deploy.yml` sukses di self-hosted runner; image `eventkita-api:13` dan `eventkita-web:9` | Runner online, workflow deploy, push commit, GitHub Actions sukses, build CapRover |
| 3. Database & Networking | **Terpenuhi** - PostgreSQL container + HTTPS domain tetap `jehanbrave.my.id` melalui Cloudflare Named Tunnel | DB app/volume/query, tunnel service, HTTPS padlock, `curl -I` |
| 4. Dokumentasi SOP | **Dokumen siap; screenshot menyusul** - laporan + checklist + diagram | Diagram arsitektur, diagram alur, langkah command, screenshot tiap tahap |

> **Catatan:** pipeline memakai self-hosted runner karena CapRover berada di
> jaringan lab (`192.168.17.128`). Runner GitHub-hosted tidak dapat menjangkau
> alamat privat tersebut. Bukti CI/CD ada pada run `46815740643` dan
> `46813772383`.

### B.2 Screenshot Wajib (Minimum)

| No | Screenshot | Yang harus terlihat | Kriteria |
|---|---|---|---|
| 1 | Dashboard Proxmox | Node `pve`, versi Proxmox, CPU/RAM/storage, VM `eventkita` | 1 |
| 2 | Summary VM | CPU, RAM, disk, network bridge, status running | 1 |
| 3 | Console VM | Login Ubuntu, `hostnamectl`, `ip -br a` dengan IP `192.168.17.128` | 1 |
| 4 | Docker & CapRover | `docker --version`, `docker service ls`, service `captain-captain` running | 1 |
| 5 | Dashboard CapRover | Halaman apps dengan `eventkita-web`, `eventkita-api`, `eventkita-db` | 1 |
| 6 | App web | Port `3000`, status running, deployment/build sukses | 1, 3 |
| 7 | App API | Port `4000`, env penting (password disensor), health check | 1, 3 |
| 8 | App database | Image `postgres:16-alpine`, volume, port internal `5432` | 3 |
| 9 | Query database | `psql` → `\dt`, `SELECT count(*) FROM "Event";` atau data seed sekolah | 3 |
| 10 | GitHub runner | Settings → Actions → Runners, self-hosted runner `Idle/Online` | 2 |
| 11 | Workflow file | `.github/workflows/deploy.yml` dengan trigger `push` ke `main` | 2 |
| 12 | Git push | Terminal `git push origin main` atau halaman commit GitHub + hash | 2 |
| 13 | Actions run | Workflow berjalan hijau, triggered by commit yang sama | 2 |
| 14 | Build CapRover | Log build sukses, image/tag baru, timestamp setelah push | 2 |
| 15 | Cloudflare Named Tunnel | `systemctl status cloudflared` aktif, dashboard tunnel `proxmox` sehat, route `jehanbrave.my.id` | 3 |
| 16 | HTTPS domain tetap | Browser address bar + ikon gembok + URL `https://jehanbrave.my.id` | 3 |
| 17 | Bukti TLS | `curl -I https://jehanbrave.my.id` → `HTTP/2 200`, atau detail certificate Cloudflare | 3 |
| 18 | Landing page | Empat acara sekolah tampil dari data seed terbaru | 4 |
| 19 | E-ticket QR | Halaman `/tickets/...` dengan QR code dan status tiket | 4 |
| 20 | Panel panitia | Daftar pesanan, tombol Setujui/Tolak, form check-in | 4 |
| 21 | Check-in sukses | Pesan berhasil dan status tiket berubah menjadi `USED` | 4 |
| 22 | Diagram arsitektur | Proxmox → VM → CapRover → web/API/DB → Tunnel → Internet | 4 |
| 23 | Diagram alur deploy | Git push → Actions runner → CapRover build → service update → user | 2, 4 |

### B.3 Screenshot Pelengkap (Nilai Tambah)

| No | Screenshot | Yang harus terlihat |
|---|---|---|
| 24 | Installer Proxmox | Boot menu, disk target, network management, progres instalasi |
| 25 | Pembuatan VM | Wizard General/OS/CPU/RAM/Disk/Network, lalu summary |
| 26 | Instalasi CapRover | Terminal instalasi, prompt domain/password (sensor), service aktif |
| 27 | Firewall/port | `ss -tlnp` atau `ufw status`; port 22/80/443/3000 sesuai kebutuhan |
| 28 | Env vars | `APP_ORIGIN`, `WEB_ORIGIN`, `DATABASE_URL` (sensor password), `SMTP_*` (sensor password) |
| 29 | Build log API | `prisma migrate deploy`, `nest build`, container start |
| 30 | Build log web | `next build`, standalone output, container start |
| 31 | Volume DB | `docker volume ls`, mount point, ukuran data |
| 32 | Backup database | `pg_dump` atau snapshot Proxmox, file backup |
| 33 | Email e-ticket | Inbox berisi subjek `E-ticket ...`, QR attachment, alamat pengirim |
| 34 | Registrasi peserta | Form daftar dan pesan sukses |
| 35 | Checkout | Pilihan jenis tiket, jumlah, tombol pesan |
| 36 | Dashboard peserta | Profil, daftar tiket, tautan e-ticket |
| 37 | Mobile view | Landing page/e-ticket di browser ponsel |
| 38 | Health check | `curl -s https://.../api/health` → `{"status":"ok"...}` |
| 39 | Rollback/restart | Riwayat deployment atau `docker service update --rollback` (jika dilakukan) |
| 40 | Troubleshooting | Contoh error dan solusi (mis. DNS pending, tunnel restart) |

### B.4 Urutan Capture yang Disarankan

1. **Proxmox & VM** (no. 1–4, 24–25) — bukti platform PaaS aktif.
2. **CapRover & aplikasi** (no. 5–9, 26–31) — bukti web/API/DB berjalan.
3. **CI/CD** (no. 10–14, 23) — bukti push memicu build/redeploy.
4. **Networking & HTTPS** (no. 15–17, 32) — bukti tunnel/reverse proxy/SSL.
5. **End-user** (no. 18–21, 33–38) — bukti aplikasi bisa dipakai.
6. **SOP & diagram** (no. 22–23) — bukti alur developer → end-user.

### B.5 Tips agar Screenshot Kuat

- Satu screenshot untuk satu klaim; jangan gabungkan terlalu banyak hal.
- Sertakan **URL publik**, **timestamp**, **commit hash**, atau **nama service**
  di layar.
- Sensor password, token, dan isi `.env` dengan blur/black box.
- Untuk CI/CD, tunjukkan rantai yang sama: commit hash di GitHub Actions →
  build log CapRover → image/tag baru → halaman publik yang berubah.
- Untuk HTTPS, tunjukkan ikon gembok dan detail certificate; jelaskan bahwa
  TLS diterminasi di Cloudflare (Named Tunnel) dan diteruskan ke CapRover.
- Beri caption di laporan, misalnya:
  `Gambar 5.3 - GitHub Actions run 46815740643 sukses setelah push commit
  4afb0ed, memicu build eventkita-api dan eventkita-web di CapRover.`
- Simpan screenshot asli (PNG) di repo laporan, bukan hanya di chat.
- Jangan memalsukan screenshot instalasi; jika instalasi dilakukan orang lain,
  gunakan dokumentasi/foto asli dan screenshot kondisi saat ini.
