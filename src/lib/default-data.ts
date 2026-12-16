import type { StoreDatabase } from '@/types/store';

export const DEFAULT_INVOICE_TEMPLATE = `====================================
INVOICE ORDER — ATELIER STUDIO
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
    tagline: 'Cardbook & Visual Design Store',
    bannerDescription:
      'Katalog layanan desain grafis, cardbook, dan layout kreatif dengan nuansa buku catatan. Pilih layanan, isi format order, dan kirim referensi Anda dengan mudah.',
    bannerImage: '',
    invoiceTemplate: DEFAULT_INVOICE_TEMPLATE,
    driveScriptUrl: '',
    driveMainFolderName: 'Orderan Atelier Halaman',
    socialLinks: [
      { id: 'soc-1', platform: 'Instagram', label: '@atelierhalaman', url: 'https://instagram.com' },
      { id: 'soc-2', platform: 'Behance', label: 'Portfolio', url: 'https://behance.net' },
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
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=80',
    },
  },
  products: [
    {
      id: 'prod-cardbook-profile',
      category: 'Cardbook',
      name: 'Custom Cardbook / Profile Card',
      price: 150000,
      images: [
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80',
      ],
      description:
        'Desain kartu profil karakter, UID card, atau bio card estetik bergaya scrapbook/cardbook lengkap dengan elemen dekorasi dan tipografi custom.',
      requiresReferencePhotos: true,
      referencePhotoHint: 'Unggah foto karakter/avatar dan moodboard warna yang diinginkan.',
      formatFields: [
        {
          id: 'fld-nama-kartu',
          label: 'Nama / Nickname di Kartu',
          type: 'text',
          placeholder: 'Contoh: Koii / Merce',
          required: true,
        },
        {
          id: 'fld-detail-teks',
          label: 'Teks / Info Tambahan (UID, Bio, Quote)',
          type: 'textarea',
          placeholder: 'Tulis semua teks yang ingin dicantumkan di cardbook',
          required: true,
        },
        {
          id: 'fld-tema',
          label: 'Nuansa Tema',
          type: 'select',
          options: ['Pastel Scrapbook', 'Grid Notebook', 'Dark Editorial', 'Playful Sticker'],
          required: true,
        },
      ],
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'prod-concept-board',
      category: 'Concept Board',
      name: 'Scrapbook Layout & Concept Board',
      price: 200000,
      images: [
        'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
      ],
      description:
        'Desain layout presentasi, portfolio board, atau moodboard multi-panel dengan elemen kertas sobek, stiker, dan catatan visual.',
      requiresReferencePhotos: true,
      referencePhotoHint: 'Unggah aset gambar atau referensi gaya board yang disukai.',
      formatFields: [
        {
          id: 'fld-ukuran',
          label: 'Rasio / Ukuran Canvas',
          type: 'select',
          options: ['16:9 Landscape', '4:5 Portrait (IG)', 'A4 Print-Ready', 'Custom'],
          required: true,
        },
        {
          id: 'fld-konten',
          label: 'Poin / Teks Utama yang Dimasukkan',
          type: 'textarea',
          placeholder: 'Tuliskan judul, subjudul, dan poin-poin isi',
          required: true,
        },
      ],
      createdAt: '2026-12-02T00:00:00.000Z',
    },
    {
      id: 'prod-character-sheet',
      category: 'Character Sheet',
      name: 'Character Profile & Info Sheet',
      price: 175000,
      images: [
        'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=80',
      ],
      description:
        'Penataan halaman profil OC/karakter lengkap dengan palet warna, biodata, dan panel detail.',
      requiresReferencePhotos: true,
      referencePhotoHint: 'Unggah gambar karakter (PNG transparan lebih baik) dan referensi layout.',
      formatFields: [
        {
          id: 'fld-char-name',
          label: 'Nama Karakter & Biodata Singkat',
          type: 'textarea',
          placeholder: 'Nama, tinggi, umur, sifat, atau detail lain',
          required: true,
        },
      ],
      createdAt: '2026-12-03T00:00:00.000Z',
    },
    {
      id: 'prod-kit-promo',
      category: 'Social Kit',
      name: 'Paket Template Feed & Story (Tanpa Foto)',
      price: 95000,
      images: [],
      description:
        'Set template konten media sosial siap pakai sesuai palet warna brand/komisi Anda. (Contoh produk tanpa foto dengan placeholder cardbook).',
      requiresReferencePhotos: true,
      referencePhotoHint: 'Unggah logo atau referensi warna brand Anda.',
      formatFields: [
        {
          id: 'fld-teks-promo',
          label: 'Teks Utama / Tagline',
          type: 'text',
          placeholder: 'Contoh: Open Commission!',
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
