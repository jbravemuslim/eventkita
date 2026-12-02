# EventKita

Platform pendaftaran dan event ticketing untuk acara sekolah dan komunitas. Monorepo berisi:

- `apps/web` — Next.js 16 App Router + Tailwind CSS 4
- `apps/api` — NestJS 11 + Prisma 6
- `packages/shared` — tipe dan skema bersama
- PostgreSQL 16 + Mailpit (development)
- CapRover (deployment demo saat ini) / Dokploy (alternatif) + Cloudflare Tunnel

## Identitas Proyek — Kelompok 10

| Item | Keterangan |
|---|---|
| **Judul** | Implementasi Platform PaaS untuk Sistem Tiket Event & Seminar Sekolah |
| **Konteks** | Panitia acara sekolah (pentas seni, turnamen olahraga, seminar) membutuhkan pendaftaran peserta dan e-ticket/QR otomatis. |
| **Tech stack** | CapRover / Dokploy + Next.js + NestJS + PostgreSQL + Mailer (Nodemailer) |
| **Deployment demo** | CapRover di VM Proxmox + Cloudflare Named Tunnel |
| **Domain** | `https://jehanbrave.my.id` (aktif; NS Cloudflare `keaton`/`marge`) |

Laporan lengkap: [`docs/LAPORAN_KELOMPOK_10.md`](docs/LAPORAN_KELOMPOK_10.md).

Status demo: alur autentikasi, pendaftaran peserta, checkout tiket, reservasi kuota,
verifikasi pembayaran, e-ticket QR, email, dan check-in panitia sudah berjalan.
Fitur utama:

- Autentikasi peserta, staff, dan admin (JWT httpOnly).
- Event dan jenis tiket dengan kuota serta batas per order.
- Checkout, reservasi kuota, dan verifikasi pembayaran manual oleh panitia.
- E-ticket dengan QR code, email otomatis, halaman tiket, dan check-in.
- Dashboard peserta dan panel admin/staff.

Seluruh situs memakai visual system gelap **Echoic** (ground `#0A0C0E`, ivory
`#EDE7DC`, amber `#E8913C`, teal `#2E6B72`) dengan tipografi Syne/Sora. Homepage
`/` adalah landing page EventKita berbahasa Indonesia: hero portal, deck acara
yang bisa dilempar, kategori, jadwal, dan CTA. Deck serta jadwal mengambil acara
publik dari `GET /api/events`; jika API kosong atau gagal, halaman menampilkan
contoh visual dan empty state yang aman. Route `/login`, `/register`,
`/events/[slug]`, dan `/dashboard` memakai tema yang sama.

---

## Prasyarat

- Node.js 24+ dan npm 11+
- Docker Desktop / Docker Engine + Compose plugin (untuk PostgreSQL dan Mailpit)
- Git

---

## Development lokal

```bash
# 1. Install dependency
npm install

# 2. Nyalakan PostgreSQL + Mailpit
docker compose -f docker-compose.dev.yml up -d

# 3. Siapkan environment API
copy apps\api\.env.example apps\api\.env

# 4. Generate Prisma Client dan jalankan migrasi
npm run db:generate
npm run db:deploy

# 5. Isi data demo
npm run db:seed

# 6. Jalankan web + API
npm run dev
```

Setelah API berjalan, tes cepat:

```bash
npm run test:smoke
```

Buka:

- Web: http://localhost:3000
- API: http://localhost:4000/api
- Swagger: http://localhost:4000/api/docs
- Mailpit: http://localhost:8025

### Akun seed (development)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@eventkita.local` | `<password-admin-demo>` |
| Staff | `staff@eventkita.local` | `<password-staff-demo>` |
| Peserta (opsional) | `siswa@eventkita.local` | `<password-peserta-demo>` |

Password demo tidak ditulis di repo publik. Isi lewat environment seed
(`SEED_*_PASSWORD`) dan bagikan terpisah saat presentasi.

Password di atas hanya untuk development (berasal dari
`apps/api/.env.example`). Production wajib memakai `SEED_ADMIN_PASSWORD`
sendiri; `SEED_STAFF_PASSWORD` dan `SEED_PARTICIPANT_PASSWORD` opsional (kalau
kosong, akun tersebut dilewati). Akun peserta hanya dibuat jika
`SEED_PARTICIPANT_PASSWORD` diisi.

Seed juga membuat empat acara demo bertema sekolah: Pentas Seni & Kreativitas
Siswa 2026, Turnamen Futsal Antar Kelas 2027, Seminar Pendidikan & Literasi
Digital 2027, dan Workshop Ekstrakurikuler & Kepemimpinan Siswa 2027. Event
demo lama diubah menjadi `DRAFT` agar tidak tampil di halaman publik. Ganti
password dan secret sebelum production.

### Perintah berguna

```bash
npm run dev:api          # API saja
npm run dev:web          # Web saja
npm run typecheck        # TypeScript check semua workspace
npm run build            # Build shared + API + web
npm run db:studio        # Prisma Studio
npm run db:migrate       # Buat/terapkan migrasi saat development
```

---

## Struktur API (ringkas)

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/health` | Status API + database |
| `POST` | `/api/auth/register` | Daftar peserta |
| `POST` | `/api/auth/login` | Login, set cookie httpOnly |
| `POST` | `/api/auth/logout` | Hapus cookie sesi |
| `GET` | `/api/auth/me` | Profil user aktif |
| `GET` | `/api/events` | Acara publik mendatang |
| `GET` | `/api/events/:slug` | Detail acara |
| `POST` | `/api/orders` | Buat pesanan + e-ticket/QR otomatis |
| `GET` | `/api/orders/mine` | Pesanan milik peserta |
| `GET` | `/api/orders` | Semua pesanan (staff/admin) |
| `POST` | `/api/orders/:orderCode/approve` | Verifikasi pembayaran (staff/admin) |
| `POST` | `/api/orders/:orderCode/reject` | Tolak pesanan (staff/admin) |
| `GET` | `/api/tickets/:code` | Detail tiket |
| `GET` | `/api/tickets/:code/qr.png` | Gambar QR tiket |
| `POST` | `/api/tickets/:code/checkin` | Check-in peserta (staff/admin) |

Autentikasi memakai JWT di cookie `httpOnly`, `SameSite=Lax`, dan `Secure` saat
`NODE_ENV=production`/`COOKIE_SECURE=true`. Browser mengakses API lewat origin
yang sama: Next.js me-rewrite `/api/*` ke API internal (`API_INTERNAL_URL`),
dan hanya domain web yang diekspos Traefik/Cloudflare. Tidak ada CORS.

---

## Deploy production (CapRover aktif, Dokploy alternatif)

> **Status demo Kelompok 10 saat ini:** aplikasi berjalan di **CapRover** pada VM
> Proxmox VE dan diakses publik lewat **Cloudflare Named Tunnel** di
> **`https://jehanbrave.my.id`**. Cloudflare Quick Tunnel tetap aktif sebagai
> fallback demo. CapRover adalah metode yang dipakai untuk demo; Dokploy menjadi
> target migrasi berikutnya.

### CI/CD CapRover (aktif untuk demo)

Push ke `main` memicu [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
pada self-hosted runner di VM Proxmox. Workflow mendeploy `eventkita-api` lalu
`eventkita-web` lewat CapRover API (`scripts/ci_deploy.sh`), kemudian menjalankan
smoke test. Kredensial disimpan sebagai GitHub Actions secrets
(`CAPROVER_URL`, `CAPROVER_PASSWORD`); jangan commit password ke repo.
Workflow `ci.yml` tetap menjadi quality gate (typecheck + build).

Metode alternatif/migrasi: **Dokploy** di VM Proxmox VE, reverse proxy **Traefik**
milik Dokploy, PostgreSQL sebagai container, dan akses internet lewat
**Cloudflare Tunnel**. Deploy dilakukan oleh **Dokploy Auto Deploy** (webhook
GitHub), bukan script deploy manual.

Panduan langkah demi langkah (dengan penanda screenshot):
[`docs/DOKPLOY_DEPLOY.md`](docs/DOKPLOY_DEPLOY.md).

### Langkah singkat

1. Buat VM Ubuntu 24.04 di Proxmox, install Dokploy.
2. Hubungkan GitHub App di Dokploy.
3. Buat Compose service:
   - Repo: `jbravemuslim/eventkita`
   - Branch: `main`
   - Compose Path: `./docker-compose.dokploy.yml`
   - Compose Type: Docker Compose
4. Isi environment production dari `.env.example` ke tab **Environment**
   Dokploy. Jangan commit `.env`.
5. Tambahkan domain aplikasi ke service `web` port `3000` dari tab
   **Domains**. Jangan memberi domain untuk `api`/`db`.
6. Buat Cloudflare Tunnel:
   - `eventkita.example.com` → `http://dokploy-traefik:80`
   - `dokploy.example.com` → `http://dokploy:3000` (panel, untuk webhook
     GitHub; lindungi dengan Cloudflare Access + application path `api/deploy`
     yang di-bypass)
7. Aktifkan **Auto Deploy**. Setiap `git push` ke `main` akan build dan
   redeploy otomatis.
8. Migrasi Prisma berjalan otomatis saat API start. Seed **manual** lewat
   terminal container API atau service `seed` (profile `tools`).

### Environment penting

- `DATABASE_URL` harus memakai host `db` dan password yang sama dengan
  `POSTGRES_PASSWORD`.
- `COOKIE_SECURE=true` untuk production HTTPS.
- `APP_ORIGIN` = URL publik aplikasi (`https://jehanbrave.my.id` pada demo ini).
- `SMTP_HOST/PORT/USER/PASS/FROM` memakai SMTP sungguhan. Mailpit hanya untuk
  development (`docker-compose.dev.yml`). Demo Kelompok 10 memakai
  `mail.nahejbrave.my.id:465` dengan mailbox `eventkita@nahejbrave.my.id`.
- `SEED_ADMIN_PASSWORD` wajib saat seed; tidak ada password default.
- `SEED_STAFF_PASSWORD` dan `SEED_PARTICIPANT_PASSWORD` opsional; isi jika
  membutuhkan akun staff/peserta demo.

Daftar lengkap ada di [`docs/DOKPLOY_DEPLOY.md`](docs/DOKPLOY_DEPLOY.md).

### Seed manual

Seed tidak otomatis di production. Dari terminal container API:

```bash
SEED_ADMIN_NAME='Admin EventKita' \
SEED_ADMIN_EMAIL='admin@example.com' \
SEED_ADMIN_PASSWORD='<password-kuat>' \
SEED_STAFF_PASSWORD='<password-staff>' \
SEED_PARTICIPANT_EMAIL='siswa@example.com' \
SEED_PARTICIPANT_PASSWORD='<password-peserta>' \
npm run db:seed
```

Atau lewat service `seed` dari direktori compose Dokploy (pastikan
`SEED_ADMIN_PASSWORD` ada di environment/.env):

```bash
docker compose -p <app-name> -f docker-compose.dokploy.yml \
  --profile tools run --rm seed
```

Seed juga membuat/memperbarui empat event demo bertema sekolah, mengarsipkan
event demo lama menjadi `DRAFT`, dan menimpa setting rekening contoh. Review
dulu, dan jangan jalankan ulang setelah data production nyata diisi.

### Backup

Gunakan **Volume Backups** Dokploy untuk volume `pg_data` dan `uploads_data`
(butuh S3 destination), atau dump PostgreSQL dari container `db`:

```bash
docker compose -p <app-name> -f docker-compose.dokploy.yml exec -T db \
  sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > backup-db.sql.gz
```

Jalankan dari direktori compose Dokploy (mis.
`/etc/dokploy/compose/<app-name>/code`). Script lama
`deploy/scripts/backup.sh` hanya untuk compose legacy Caddy.

### Deploy update

```bash
git push origin main
```

Untuk demo CapRover saat ini, `git push origin main` memicu
`.github/workflows/deploy.yml` (self-hosted runner di VM Proxmox). Workflow
menjalankan `scripts/ci_deploy.sh` untuk `eventkita-api` lalu `eventkita-web`,
dan smoke test endpoint. `ci.yml` tetap menjadi quality gate. Jika migrasi ke
Dokploy, gunakan Auto Deploy dan workflow deploy CapRover tidak dijalankan.

> **Penting untuk scanner kamera:** browser hanya mengizinkan kamera di secure
> context. Gunakan domain + HTTPS (Cloudflare Tunnel) atau `localhost`. Kalau
> akses lewat `http://IP-LAN`, scanner kamera tidak akan jalan; input kode
> manual tetap tersedia.

### Metode aktif

- [`docs/CAPROVER_DEPLOY.md`](docs/CAPROVER_DEPLOY.md) — CapRover + Cloudflare
  Named Tunnel (domain tetap) dan Quick Tunnel fallback; metode demo Kelompok 10.

### Metode alternatif/lama

- [`docs/PROXMOX_DEPLOY.md`](docs/PROXMOX_DEPLOY.md) — Docker Compose + Caddy
  manual (legacy).
- `docker-compose.yml` dan `deploy/caddy/Caddyfile` hanya untuk metode legacy.
- `docker-compose.dev.yml` tetap dipakai untuk development lokal.

---

## Roadmap

- Migrasi deployment ke Dokploy; domain tetap `jehanbrave.my.id` sudah aktif.
- Laporan/ekspor peserta, scanner kamera, dan pembayaran otomatis.
- Hardening keamanan, backup terjadwal, dan monitoring.
