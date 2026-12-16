import type { StoreDatabase } from '@/types/store';

export const DEFAULT_INVOICE_TEMPLATE = `====================================
INVOICE ORDER — ATELIER BUKU
====================================
No. Invoice : {{invoice_no}}
Tanggal     : {{tanggal}}
Nama Buyer  : {{nama}}
Kontak      : {{kontak}}

------------------------------------
DAFTAR PESANAN:
{{produk_list}}

Total Bayar : {{total}}
Metode Bayar: {{payment_method}}
------------------------------------

FORMAT & DETAIL PESANAN:
{{format_detail}}

Catatan Tambahan:
{{catatan}}

Folder Bukti & Referensi Drive:
{{drive_folder_url}}
====================================
Terima kasih! Silakan kirim pesan ini ke Admin untuk konfirmasi antrean pengerjaan.`;

export const DEFAULT_STORE_DATA: StoreDatabase = {
  settings: {
    storeName: 'Atelier Halaman',
    tagline: 'Kurasi Desain Bertema Buku & Editorial',
    bannerDescription:
      'Setiap karya dirancang layaknya sampul buku klasik—hangat, berkarakter, dan siap dicetak maupun dipublikasikan secara digital.',
    bannerImage: '',
    invoiceTemplate: DEFAULT_INVOICE_TEMPLATE,
    driveScriptUrl: '',
    driveMainFolderName: 'Orderan Atelier Halaman',
    socialLinks: [
      { id: 'soc-1', platform: 'Instagram', label: '@atelierhalaman', url: 'https://instagram.com' },
      { id: 'soc-2', platform: 'Behance', label: 'Portfolio Kurasi', url: 'https://behance.net' },
      { id: 'soc-3', platform: 'TikTok', label: '@atelierhalaman.studio', url: 'https://tiktok.com' },
    ],
    chatChannels: [
      {
        id: 'chat-1',
        app: 'whatsapp',
        label: 'Konfirmasi via WhatsApp Admin',
        target: '6281234567890',
        prefillInvoice: true,
      },
      {
        id: 'chat-2',
        app: 'telegram',
        label: 'Konfirmasi via Telegram',
        target: '@atelieradmin',
        prefillInvoice: true,
      },
    ],
    contactPage: {
      title: 'ATELIER HALAMAN',
      bio: 'Selamat datang di ruang kontak & portofolio kami. Semua karya desain dibuat secara custom sesuai brief Anda. Mohon siapkan referensi warna, ukuran, dan materi teks sebelum melakukan pemesanan agar proses pengerjaan berjalan lancar.',
      portfolioUrl: 'https://behance.net',
      portfolioLabel: 'Lihat Kumpulan Portofolio',
      coverImage:
        'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1000&q=80',
    },
  },
  products: [
    {
      id: 'prod-cover-klasik',
      category: 'Cover Design',
      name: 'Desain Sampul Buku Klasik',
      price: 175000,
      images: [
        'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=80',
      ],
      description:
        'Desain sampul depan, punggung (spine), dan belakang siap cetak (CMYK 300 DPI) plus versi e-book. Cocok untuk novel, antologi puisi, maupun jurnal indie.',
      requiresReferencePhotos: true,
      referencePhotoHint: 'Unggah moodboard, sketsa kasar, atau foto referensi gaya sampul yang diinginkan.',
      formatFields: [
        {
          id: 'fld-judul',
          label: 'Judul Buku & Subjudul',
          type: 'text',
          placeholder: 'Contoh: Senja di Beranda — Kumpulan Cerita Pendek',
          required: true,
        },
        {
          id: 'fld-penulis',
          label: 'Nama Penulis / Penerbit',
          type: 'text',
          placeholder: 'Nama yang ingin dicantumkan di sampul',
          required: true,
        },
        {
          id: 'fld-nuansa',
          label: 'Nuansa Warna & Gaya',
          type: 'select',
          options: ['Hangat / Vintage Kertas', 'Minimalis Modern', 'Gelap / Misteri', 'Botanical / Ilustratif'],
          required: true,
        },
        {
          id: 'fld-blurb',
          label: 'Sinopsis / Blurb Sampul Belakang',
          type: 'textarea',
          placeholder: 'Tulis ringkasan singkat untuk bagian belakang buku (opsional)',
          required: false,
        },
      ],
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'prod-layout-editorial',
      category: 'Editorial Layout',
      name: 'Tata Letak & Tipografi Isi Buku',
      price: 250000,
      images: [
        'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
      ],
      description:
        'Penataan margin, header bab, nomor halaman, dan pemilihan font yang nyaman dibaca hingga 200 halaman (export PDF Print-Ready + EPUB).',
      requiresReferencePhotos: true,
      referencePhotoHint: 'Unggah contoh halaman atau referensi layout yang disukai (jika ada).',
      formatFields: [
        {
          id: 'fld-ukuran',
          label: 'Ukuran Kertas Buku',
          type: 'select',
          options: ['A5 (14.8 x 21 cm)', '14 x 20 cm (Standar Novel)', 'B5 (17.6 x 25 cm)', 'Custom'],
          required: true,
        },
        {
          id: 'fld-halaman',
          label: 'Perkiraan Jumlah Halaman',
          type: 'text',
          placeholder: 'Contoh: ±160 halaman',
          required: true,
        },
      ],
      createdAt: '2026-12-02T00:00:00.000Z',
    },
    {
      id: 'prod-ilustrasi-bab',
      category: 'Book Illustration',
      name: 'Ilustrasi Pembuka Bab (Set 5 Vignette)',
      price: 120000,
      images: [
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=900&q=80',
      ],
      description:
        'Lima ilustrasi garis halus (line-art / tinta) bertema objek atau suasana cerita untuk mempercantik setiap awal bab.',
      requiresReferencePhotos: true,
      referencePhotoHint: 'Unggah foto objek atau referensi gaya gambar.',
      formatFields: [
        {
          id: 'fld-objek',
          label: 'Daftar 5 Objek / Adegan Ilustrasi',
          type: 'textarea',
          placeholder: 'Contoh: 1. Secangkir kopi, 2. Lampu meja, 3. Jendela hujan...',
          required: true,
        },
      ],
      createdAt: '2026-12-03T00:00:00.000Z',
    },
    {
      id: 'prod-konsultasi-katalog',
      category: 'Branding & Kit',
      name: 'Paket Kit Promosi Rilis Buku (Tanpa Foto)',
      price: 95000,
      images: [],
      description:
        'Template feed Instagram, story hitung mundur rilis, dan kartu penanda buku (bookmark) siap cetak. Contoh produk tanpa foto (tampil placeholder estetik).',
      requiresReferencePhotos: true,
      referencePhotoHint: 'Unggah foto cover buku Anda agar warna kit promosi selaras.',
      formatFields: [
        {
          id: 'fld-teks-promo',
          label: 'Teks Utama / Tagline Promosi',
          type: 'text',
          placeholder: 'Contoh: Pre-Order Dibuka 20 Desember!',
          required: true,
        },
      ],
      createdAt: '2026-12-04T00:00:00.000Z',
    },
  ],
  paymentMethods: [
    {
      id: 'pay-qris',
      title: 'QRIS Atelier Halaman',
      description: 'Scan QRIS dari aplikasi m-Banking atau E-Wallet apa saja (BCA, Mandiri, GoPay, OVO, Dana, ShopeePay). Bebas biaya admin.',
      image: 'https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=ATELIER-HALAMAN-QRIS-DEMO',
    },
    {
      id: 'pay-bca',
      title: 'Transfer Bank BCA',
      description: 'No. Rekening: 1234-5678-90 a.n. Atelier Halaman Studio. Mohon sertakan berita transfer nama pemesan.',
      image: '',
    },
    {
      id: 'pay-ewallet',
      title: 'DANA / GoPay / SeaBank',
      description: 'Nomor Tujuan: 0812-3456-7890 a.n. Atelier Halaman. Kirim bukti screenshot setelah transfer berhasil.',
      image: '',
    },
  ],
  orders: [],
};
