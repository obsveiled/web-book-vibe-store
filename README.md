# Atelier Halaman — Book-Themed Design Store

Website store bertema buku dengan animasi scroll, galeri produk multi-foto, keranjang belanja, alur checkout terintegrasi Google Drive (1 folder per invoice), invoice otomatis, dan Admin Dashboard di dalam website.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` untuk storefront dan `http://localhost:3000/admin` untuk Admin Dashboard (password default: `admin123`, bisa diubah lewat `ADMIN_PASSWORD` di `.env.local`).

## Integrasi Google Drive (Folder Otomatis Per Invoice)

1. Buka [Google Apps Script](https://script.google.com) menggunakan akun Google seller.
2. Buat proyek baru (**New Project**), lalu salin seluruh isi file `google-apps-script/Code.gs`.
3. Klik **Deploy → New deployment → Web app**:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
4. Salin **Web App URL** yang muncul.
5. Masuk ke `/admin` → tab **Store, Sosmed & Drive** → tempel URL tersebut dan klik **Simpan Pengaturan Toko**.

## Serah Terima ke Pemilik Baru

1. Duplikasi/pindahkan repository ini ke akun GitHub & hosting (Vercel/VPS) pemilik baru.
2. Atur `ADMIN_PASSWORD` di environment variables hosting.
3. Pemilik baru men-deploy `google-apps-script/Code.gs` di akun Google mereka sendiri dan menempelkan Web App URL baru di `/admin`.
4. Semua pricelist, format pembelian per produk, metode pembayaran, wording invoice, social media, dan kanal chat admin dapat diubah langsung dari `/admin` tanpa menyentuh kode.
