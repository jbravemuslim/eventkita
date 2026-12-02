import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

type DemoTicketType = {
  name: string;
  description: string;
  price: number;
  quota: number;
  maxPerOrder: number;
  sortOrder: number;
};

type DemoEvent = {
  slug: string;
  title: string;
  description: string;
  category: string;
  locationName: string;
  address: string;
  bannerUrl: string;
  startAt: Date;
  endAt: Date;
  timezone: string;
  status: 'PUBLISHED';
  paymentDeadlineHours: number;
  terms: string;
  ticketTypes: DemoTicketType[];
};

const demoEvents: DemoEvent[] = [
  {
    slug: 'pentas-seni-kreativitas-siswa-2026',
    title: 'Pentas Seni & Kreativitas Siswa 2026',
    description:
      'Malam panggung sekolah yang menampilkan musik, tari, teater, dan pameran karya siswa. Acara ini menjadi ruang bagi setiap kelas dan ekstrakurikuler untuk menunjukkan hasil latihan mereka di depan teman, guru, dan orang tua.',
    category: 'Pentas Seni',
    locationName: 'Aula Utama Sekolah',
    address: 'Jl. Pendidikan No. 10, Jakarta',
    bannerUrl:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1600&q=80',
    startAt: new Date('2026-12-19T09:00:00+07:00'),
    endAt: new Date('2026-12-19T15:00:00+07:00'),
    timezone: 'Asia/Jakarta',
    status: 'PUBLISHED',
    paymentDeadlineHours: 24,
    terms:
      'Tiket berlaku untuk satu orang dan satu kali masuk. Siswa wajib menunjukkan e-ticket dan QR code saat check-in. Dilarang membawa minuman keras atau benda berbahaya ke area sekolah.',
    ticketTypes: [
      {
        name: 'Siswa',
        description: 'Tiket masuk untuk siswa dengan kartu pelajar aktif.',
        price: 25_000,
        quota: 300,
        maxPerOrder: 2,
        sortOrder: 1,
      },
      {
        name: 'Umum',
        description: 'Tiket masuk untuk orang tua, wali, dan masyarakat umum.',
        price: 50_000,
        quota: 200,
        maxPerOrder: 4,
        sortOrder: 2,
      },
      {
        name: 'VIP',
        description: 'Kursi prioritas di baris depan dan merchandise acara.',
        price: 100_000,
        quota: 50,
        maxPerOrder: 2,
        sortOrder: 3,
      },
    ],
  },
  {
    slug: 'turnamen-futsal-antar-kelas-2027',
    title: 'Turnamen Futsal Antar Kelas 2027',
    description:
      'Kompetisi futsal antar kelas yang mempertemukan tim terbaik dari setiap angkatan. Selain pertandingan, tersedia tribun suporter, bazar makanan, dan sesi foto bersama tim favorit.',
    category: 'Olahraga',
    locationName: 'Lapangan Futsal Sekolah',
    address: 'Kompleks Sekolah, Jl. Pendidikan No. 10, Jakarta',
    bannerUrl:
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1600&q=80',
    startAt: new Date('2027-01-10T08:00:00+07:00'),
    endAt: new Date('2027-01-10T17:00:00+07:00'),
    timezone: 'Asia/Jakarta',
    status: 'PUBLISHED',
    paymentDeadlineHours: 24,
    terms:
      'Pemain wajib hadir 30 menit sebelum pertandingan dan membawa kartu pelajar. Tiket suporter berlaku untuk satu orang. Panitia berhak menunda pertandingan jika cuaca tidak mendukung.',
    ticketTypes: [
      {
        name: 'Pemain',
        description: 'Pendaftaran satu pemain untuk tim kelas. Termasuk jersey dan air mineral.',
        price: 75_000,
        quota: 120,
        maxPerOrder: 1,
        sortOrder: 1,
      },
      {
        name: 'Suporter',
        description: 'Tiket masuk tribun suporter untuk satu orang.',
        price: 15_000,
        quota: 400,
        maxPerOrder: 4,
        sortOrder: 2,
      },
    ],
  },
  {
    slug: 'seminar-pendidikan-literasi-digital-2027',
    title: 'Seminar Pendidikan & Literasi Digital 2027',
    description:
      'Seminar sehari untuk siswa, guru, dan orang tua tentang literasi digital, keamanan bermedia sosial, dan cara memanfaatkan teknologi untuk belajar. Menghadirkan praktisi pendidikan dan kreator konten lokal.',
    category: 'Seminar',
    locationName: 'Aula Utama Sekolah',
    address: 'Jl. Pendidikan No. 10, Jakarta',
    bannerUrl:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1600&q=80',
    startAt: new Date('2027-01-24T09:00:00+07:00'),
    endAt: new Date('2027-01-24T14:00:00+07:00'),
    timezone: 'Asia/Jakarta',
    status: 'PUBLISHED',
    paymentDeadlineHours: 24,
    terms:
      'Tiket yang sudah dibayar tidak dapat dikembalikan. Peserta wajib membawa e-ticket dan menunjukkan QR code saat check-in. Sertifikat diberikan kepada peserta yang mengikuti seluruh sesi.',
    ticketTypes: [
      {
        name: 'Early Bird',
        description: 'Harga khusus untuk 100 pendaftar pertama.',
        price: 40_000,
        quota: 100,
        maxPerOrder: 4,
        sortOrder: 1,
      },
      {
        name: 'Regular',
        description: 'Tiket reguler termasuk akses seluruh sesi dan sertifikat.',
        price: 60_000,
        quota: 200,
        maxPerOrder: 6,
        sortOrder: 2,
      },
    ],
  },
  {
    slug: 'workshop-ekstrakurikuler-kepemimpinan-2027',
    title: 'Workshop Ekstrakurikuler & Kepemimpinan Siswa 2027',
    description:
      'Workshop untuk pengurus OSIS, ketua ekstrakurikuler, dan siswa yang ingin belajar mengelola acara sekolah. Materi mencakup perencanaan kegiatan, kerja sama tim, public speaking, dan evaluasi acara.',
    category: 'Workshop',
    locationName: 'Ruang Multimedia Sekolah',
    address: 'Jl. Pendidikan No. 10, Jakarta',
    bannerUrl:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1600&q=80',
    startAt: new Date('2027-02-07T09:00:00+07:00'),
    endAt: new Date('2027-02-07T15:00:00+07:00'),
    timezone: 'Asia/Jakarta',
    status: 'PUBLISHED',
    paymentDeadlineHours: 24,
    terms:
      'Peserta wajib membawa laptop atau alat tulis. Tiket termasuk materi digital dan makan siang. Peserta yang sudah terdaftar dapat mengalihkan tiket maksimal 2 hari sebelum acara.',
    ticketTypes: [
      {
        name: 'Peserta',
        description: 'Akses penuh workshop, materi digital, dan makan siang.',
        price: 50_000,
        quota: 80,
        maxPerOrder: 2,
        sortOrder: 1,
      },
      {
        name: 'Pengurus OSIS',
        description: 'Harga khusus pengurus OSIS dan ketua ekstrakurikuler.',
        price: 35_000,
        quota: 40,
        maxPerOrder: 2,
        sortOrder: 2,
      },
    ],
  },
];

// Event demo lama tetap disimpan untuk integritas data, tetapi tidak lagi
// tampil di halaman publik setelah seed dijalankan.
const legacyDemoSlugs = [
  'workshop-produk-digital-komunitas-2026',
  'meetup-komunitas-kreatif-2026',
  'festival-musik-lokal-2026',
  'seminar-teknologi-komunitas-2026',
];

async function upsertUser(input: {
  name: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'STAFF' | 'PARTICIPANT';
}) {
  const passwordHash = await bcrypt.hash(input.password, 12);

  return prisma.user.upsert({
    where: { email: input.email },
    update: {
      name: input.name,
      passwordHash,
      role: input.role,
    },
    create: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
    },
  });
}

async function main() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? 'admin@eventkita.local').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME ?? 'Admin EventKita';

  if (!adminPassword) {
    throw new Error(
      'SEED_ADMIN_PASSWORD wajib diisi. Seed tidak memakai password default.',
    );
  }

  const staffEmail = (process.env.SEED_STAFF_EMAIL ?? 'staff@eventkita.local').toLowerCase();
  const staffPassword = process.env.SEED_STAFF_PASSWORD;
  const staffName = process.env.SEED_STAFF_NAME ?? 'Staff Check-in';

  await upsertUser({
    name: adminName,
    email: adminEmail,
    password: adminPassword,
    role: 'ADMIN',
  });

  if (staffPassword) {
    await upsertUser({
      name: staffName,
      email: staffEmail,
      password: staffPassword,
      role: 'STAFF',
    });
  } else {
    console.log('SEED_STAFF_PASSWORD tidak diisi; akun staff dilewati.');
  }

  const participantEmail = (
    process.env.SEED_PARTICIPANT_EMAIL ?? 'siswa@eventkita.local'
  ).toLowerCase();
  const participantPassword = process.env.SEED_PARTICIPANT_PASSWORD;
  const participantName = process.env.SEED_PARTICIPANT_NAME ?? 'Siswa Demo';

  if (participantPassword) {
    await upsertUser({
      name: participantName,
      email: participantEmail,
      password: participantPassword,
      role: 'PARTICIPANT',
    });
  } else {
    console.log('SEED_PARTICIPANT_PASSWORD tidak diisi; akun peserta demo dilewati.');
  }

  for (const demoEvent of demoEvents) {
    const { ticketTypes, ...eventData } = demoEvent;
    const event = await prisma.event.upsert({
      where: { slug: eventData.slug },
      update: eventData,
      create: eventData,
    });

    for (const ticketType of ticketTypes) {
      await prisma.ticketType.upsert({
        where: {
          eventId_name: {
            eventId: event.id,
            name: ticketType.name,
          },
        },
        update: {
          description: ticketType.description,
          price: ticketType.price,
          quota: ticketType.quota,
          maxPerOrder: ticketType.maxPerOrder,
          sortOrder: ticketType.sortOrder,
          isActive: true,
        },
        create: {
          eventId: event.id,
          ...ticketType,
          isActive: true,
        },
      });
    }

    console.log(`Event : ${eventData.title} (${eventData.slug})`);
  }

  const archived = await prisma.event.updateMany({
    where: { slug: { in: legacyDemoSlugs } },
    data: { status: 'DRAFT' },
  });
  if (archived.count > 0) {
    console.log(`Arsip : ${archived.count} event demo lama diubah menjadi DRAFT`);
  }

  await prisma.setting.upsert({
    where: { key: 'bank_account' },
    update: {
      value:
        'Bank BCA · 1234567890 · a.n. Panitia EventKita (contoh, ganti di menu pengaturan)',
    },
    create: {
      key: 'bank_account',
      value:
        'Bank BCA · 1234567890 · a.n. Panitia EventKita (contoh, ganti di menu pengaturan)',
    },
  });

  console.log('Seed selesai.');
  console.log(`Admin : ${adminEmail}`);
  if (staffPassword) {
    console.log(`Staff : ${staffEmail}`);
  }
  if (participantPassword) {
    console.log(`Peserta: ${participantEmail}`);
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
