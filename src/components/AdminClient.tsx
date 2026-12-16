'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CreditCard,
  ExternalLink,
  FolderCog,
  Lock,
  MessageSquare,
  Plus,
  ReceiptText,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { formatIDR } from '@/lib/domain';
import type {
  ChatAppType,
  OrderRecord,
  PaymentMethod,
  Product,
  ProductFormatField,
  StoreSettings,
} from '@/types/store';

interface AdminClientProps {
  initialSettings: StoreSettings;
  initialProducts: Product[];
  initialPayments: PaymentMethod[];
}

type AdminTab = 'products' | 'payments' | 'invoice' | 'store' | 'orders';

async function fileToDataUrl(file: File): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return rawUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const compressed = canvas.toDataURL('image/webp', 0.82);
      resolve(compressed.length < rawUrl.length ? compressed : rawUrl);
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export function AdminClient({
  initialSettings,
  initialProducts,
  initialPayments,
}: AdminClientProps) {
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('products');
  const [settings, setSettings] = useState<StoreSettings>(() => ({
    ...initialSettings,
    contactPage: initialSettings.contactPage || {
      title: initialSettings.storeName,
      bio: initialSettings.bannerDescription,
      portfolioUrl: '',
      portfolioLabel: 'Lihat Portofolio',
      coverImage: '',
    },
  }));
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [payments, setPayments] = useState<PaymentMethod[]>(initialPayments);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [toast, setToast] = useState('');

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [editingPayment, setEditingPayment] = useState<PaymentMethod | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setAuthError('Password salah. Default awal: admin123');
      return;
    }
    setAuthed(true);
    const ordRes = await fetch('/api/orders', {
      headers: { 'x-admin-password': password },
    });
    if (ordRes.ok) {
      const ordJson = (await ordRes.json()) as { orders: OrderRecord[] };
      setOrders(ordJson.orders || []);
    }
  };

  const startNewProduct = () => {
    setEditingProduct({
      id: '',
      category: '',
      name: '',
      price: 100000,
      images: [],
      description: '',
      formatFields: [
        {
          id: `fld-${Date.now()}`,
          label: 'Judul / Teks Utama',
          type: 'text',
          placeholder: 'Isi detail yang diinginkan',
          required: true,
        },
      ],
      requiresReferencePhotos: true,
      referencePhotoHint: 'Unggah foto referensi desain.',
      createdAt: new Date().toISOString(),
    });
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify(editingProduct),
    });
    if (res.ok) {
      const data = (await res.json()) as { products: Product[] };
      setProducts(data.products);
      setEditingProduct(null);
      showToast('Produk berhasil disimpan!');
    }
  };

  const deleteProduct = async (id: string) => {
    const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': password },
    });
    if (res.ok) {
      const data = (await res.json()) as { products: Product[] };
      setProducts(data.products);
      showToast('Produk dihapus.');
    }
  };

  const startNewPayment = () => {
    setEditingPayment({ id: '', title: '', description: '', image: '' });
  };

  const savePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPayment) return;
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify(editingPayment),
    });
    if (res.ok) {
      const data = (await res.json()) as { paymentMethods: PaymentMethod[] };
      setPayments(data.paymentMethods);
      setEditingPayment(null);
      showToast('Metode payment disimpan!');
    }
  };

  const deletePayment = async (id: string) => {
    const res = await fetch(`/api/payments?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': password },
    });
    if (res.ok) {
      const data = (await res.json()) as { paymentMethods: PaymentMethod[] };
      setPayments(data.paymentMethods);
      showToast('Metode payment dihapus.');
    }
  };

  const saveSettings = async () => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const data = (await res.json()) as { settings: StoreSettings };
        setSettings(data.settings);
        showToast('Pengaturan toko berhasil disimpan!');
      } else {
        const errText = await res.text().catch(() => '');
        showToast(`Gagal menyimpan (${res.status}). Coba perkecil ukuran foto atau cek koneksi.`);
        console.error('saveSettings failed:', res.status, errText);
      }
    } catch (err) {
      showToast('Gagal menyimpan pengaturan. Cek koneksi atau ukuran file.');
      console.error('saveSettings error:', err);
    }
  };

  const updateContactPage = (patch: Partial<NonNullable<StoreSettings['contactPage']>>) => {
    setSettings({
      ...settings,
      contactPage: {
        title: settings.contactPage?.title || settings.storeName,
        bio: settings.contactPage?.bio || '',
        portfolioUrl: settings.contactPage?.portfolioUrl || '',
        portfolioLabel: settings.contactPage?.portfolioLabel || 'Lihat Portofolio',
        coverImage: settings.contactPage?.coverImage || '',
        ...patch,
      },
    });
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-parchment/60">
        <div className="w-full max-w-md p-8 rounded-2xl bg-white border border-rule shadow-lg space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-oxblood text-paper flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-ink">Admin Dashboard</h1>
            <p className="text-sm text-stone">
              Kelola pricelist, format order, payment, kontak/portofolio, wording invoice, dan Google Drive.
            </p>
          </div>

          {authError && (
            <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs text-center">
              {authError}
            </p>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-pass" className="block text-sm font-medium text-ink mb-1.5">
                Password Admin
              </label>
              <input
                id="admin-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password (default: admin123)"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-rule bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-oxblood"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-oxblood text-paper font-medium hover:bg-ink transition-colors"
            >
              Masuk ke Dashboard
            </button>
          </form>

          <div className="text-center">
            <Link href="/" className="text-xs text-stone hover:text-oxblood inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-rule">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-stone hover:text-oxblood"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Lihat Store</span>
            </Link>
            <span className="text-rule">|</span>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-ink">
              Admin — {settings.storeName}
            </h1>
          </div>

          {toast && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-medium">
              <Check className="w-3.5 h-3.5" />
              {toast}
            </span>
          )}
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto pb-2">
          {[
            { id: 'products', label: 'Pricelist & Format', icon: BookOpen },
            { id: 'payments', label: 'Payment Methods', icon: CreditCard },
            { id: 'invoice', label: 'Invoice & Chat Admin', icon: MessageSquare },
            { id: 'store', label: 'Banner, Kontak & Drive', icon: FolderCog },
            { id: 'orders', label: `Riwayat Order (${orders.length})`, icon: ReceiptText },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-oxblood text-paper'
                    : 'text-stone hover:text-ink hover:bg-parchment'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* TAB 1: PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-3xl font-bold text-ink">Kelola Pricelist</h2>
              <button
                type="button"
                onClick={startNewProduct}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-oxblood text-paper text-sm font-medium hover:bg-ink transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Produk</span>
              </button>
            </div>

            {editingProduct && (
              <form
                onSubmit={saveProduct}
                className="p-6 rounded-2xl bg-white border border-oxblood/40 shadow-sm space-y-5"
              >
                <h3 className="font-serif text-2xl font-semibold">
                  {editingProduct.id ? 'Edit Produk' : 'Produk Baru'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-stone mb-1">
                      Jenis / Kategori *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.category}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, category: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone mb-1">
                      Nama Barang / Layanan *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone mb-1">
                      Harga (IDR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editingProduct.price}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Deskripsi</label>
                  <textarea
                    rows={3}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-stone">
                    Foto Produk (Opsional, bisa banyak untuk carousel)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Paste URL foto lalu klik Tambah..."
                      className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newImageUrl.trim()) return;
                        setEditingProduct({
                          ...editingProduct,
                          images: [...editingProduct.images, newImageUrl.trim()],
                        });
                        setNewImageUrl('');
                      }}
                      className="px-4 py-2 rounded-xl bg-parchment border border-rule text-xs font-medium hover:bg-rule/40"
                    >
                      + Tambah URL
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-parchment border border-rule text-xs font-medium cursor-pointer hover:bg-rule/40">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          const urls = await Promise.all(files.map(fileToDataUrl));
                          setEditingProduct({
                            ...editingProduct,
                            images: [...editingProduct.images, ...urls],
                          });
                        }}
                      />
                    </label>
                  </div>

                  {editingProduct.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {editingProduct.images.map((img, i) => (
                        <div key={i} className="relative w-20 h-16 rounded-lg overflow-hidden border border-rule">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({
                                ...editingProduct,
                                images: editingProduct.images.filter((_, idx) => idx !== i),
                              })
                            }
                            className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-ink/80 text-paper flex items-center justify-center text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-parchment/60 border border-rule space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink">
                      Format Pembelian (Diisi Buyer Saat Checkout)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          formatFields: [
                            ...editingProduct.formatFields,
                            {
                              id: `fld-${Date.now()}`,
                              label: 'Field Baru',
                              type: 'text',
                              placeholder: '',
                              required: true,
                            },
                          ],
                        })
                      }
                      className="text-xs px-3 py-1.5 rounded-full bg-white border border-rule font-medium hover:border-oxblood"
                    >
                      + Tambah Field Format
                    </button>
                  </div>

                  {editingProduct.formatFields.map((fld, idx) => (
                    <div
                      key={fld.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-3 rounded-xl border border-rule"
                    >
                      <input
                        type="text"
                        value={fld.label}
                        onChange={(e) => {
                          const next = [...editingProduct.formatFields];
                          next[idx] = { ...fld, label: e.target.value };
                          setEditingProduct({ ...editingProduct, formatFields: next });
                        }}
                        placeholder="Label pertanyaan"
                        className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-rule text-xs"
                      />
                      <select
                        value={fld.type}
                        onChange={(e) => {
                          const next = [...editingProduct.formatFields];
                          next[idx] = {
                            ...fld,
                            type: e.target.value as ProductFormatField['type'],
                          };
                          setEditingProduct({ ...editingProduct, formatFields: next });
                        }}
                        className="sm:col-span-2 px-2 py-1.5 rounded-lg border border-rule text-xs"
                      >
                        <option value="text">Teks Singkat</option>
                        <option value="textarea">Paragraf</option>
                        <option value="select">Pilihan (Dropdown)</option>
                      </select>
                      <input
                        type="text"
                        value={
                          fld.type === 'select'
                            ? (fld.options || []).join(', ')
                            : fld.placeholder || ''
                        }
                        onChange={(e) => {
                          const next = [...editingProduct.formatFields];
                          if (fld.type === 'select') {
                            next[idx] = {
                              ...fld,
                              options: e.target.value.split(',').map((s) => s.trim()),
                            };
                          } else {
                            next[idx] = { ...fld, placeholder: e.target.value };
                          }
                          setEditingProduct({ ...editingProduct, formatFields: next });
                        }}
                        placeholder={
                          fld.type === 'select' ? 'Opsi pisah koma (A, B, C)' : 'Placeholder'
                        }
                        className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-rule text-xs"
                      />
                      <label className="sm:col-span-1 flex items-center gap-1 text-xs">
                        <input
                          type="checkbox"
                          checked={fld.required}
                          onChange={(e) => {
                            const next = [...editingProduct.formatFields];
                            next[idx] = { ...fld, required: e.target.checked };
                            setEditingProduct({ ...editingProduct, formatFields: next });
                          }}
                        />
                        Wajib
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            formatFields: editingProduct.formatFields.filter((_, i) => i !== idx),
                          })
                        }
                        className="sm:col-span-1 text-stone hover:text-oxblood flex justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  <label className="flex items-center gap-2 text-xs font-medium text-ink pt-1">
                    <input
                      type="checkbox"
                      checked={editingProduct.requiresReferencePhotos}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          requiresReferencePhotos: e.target.checked,
                        })
                      }
                    />
                    <span>Wajibkan buyer unggah foto referensi saat isi format</span>
                  </label>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="px-5 py-2.5 rounded-full border border-rule text-sm"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-oxblood text-paper text-sm font-medium"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Produk</span>
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="p-5 rounded-2xl bg-white border border-rule flex items-start justify-between gap-4"
                >
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-oxblood font-semibold">
                      {p.category}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-ink">{p.name}</h3>
                    <p className="text-sm font-medium text-stone">{formatIDR(p.price)}</p>
                    <p className="text-xs text-stone mt-1">
                      {p.images.length} foto • {p.formatFields.length} field format
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(p)}
                      className="px-3 py-1.5 rounded-full border border-rule text-xs font-medium hover:bg-parchment"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      className="p-2 text-stone hover:text-oxblood"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: PAYMENTS */}
        {tab === 'payments' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-3xl font-bold text-ink">Metode Pembayaran</h2>
              <button
                type="button"
                onClick={startNewPayment}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-oxblood text-paper text-sm font-medium hover:bg-ink"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Payment</span>
              </button>
            </div>

            {editingPayment && (
              <form
                onSubmit={savePayment}
                className="p-6 rounded-2xl bg-white border border-oxblood/40 space-y-4"
              >
                <h3 className="font-serif text-2xl font-semibold">
                  {editingPayment.id ? 'Edit Payment' : 'Payment Baru'}
                </h3>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">
                    Judul Payment *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPayment.title}
                    onChange={(e) =>
                      setEditingPayment({ ...editingPayment, title: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">
                    Deskripsi / No. Rekening
                  </label>
                  <textarea
                    rows={3}
                    value={editingPayment.description}
                    onChange={(e) =>
                      setEditingPayment({ ...editingPayment, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-stone">
                    Foto / QR Code (Opsional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={editingPayment.image || ''}
                      onChange={(e) =>
                        setEditingPayment({ ...editingPayment, image: e.target.value })
                      }
                      placeholder="URL gambar QR / logo..."
                      className="flex-1 px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                    />
                    <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-parchment border border-rule text-xs font-medium cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload QR</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await fileToDataUrl(file);
                          setEditingPayment({ ...editingPayment, image: url });
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingPayment(null)}
                    className="px-5 py-2 rounded-full border border-rule text-sm"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-full bg-oxblood text-paper text-sm font-medium"
                  >
                    Simpan Payment
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {payments.map((m) => (
                <div
                  key={m.id}
                  className="p-5 rounded-2xl bg-white border border-rule flex justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-serif text-xl font-bold">{m.title}</h3>
                    <p className="text-xs text-stone whitespace-pre-line">{m.description}</p>
                  </div>
                  <div className="flex gap-2 shrink-0 items-start">
                    <button
                      type="button"
                      onClick={() => setEditingPayment(m)}
                      className="px-3 py-1.5 rounded-full border border-rule text-xs font-medium"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePayment(m.id)}
                      className="p-2 text-stone hover:text-oxblood"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: INVOICE & CHAT ADMIN */}
        {tab === 'invoice' && (
          <div className="space-y-8">
            <div className="p-6 rounded-2xl bg-white border border-rule space-y-4">
              <h2 className="font-serif text-3xl font-bold text-ink">
                Template Wording Invoice
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {[
                  '{{invoice_no}}',
                  '{{tanggal}}',
                  '{{nama}}',
                  '{{kontak}}',
                  '{{produk_list}}',
                  '{{format_detail}}',
                  '{{payment_method}}',
                  '{{total}}',
                  '{{catatan}}',
                  '{{drive_folder_url}}',
                ].map((token) => (
                  <button
                    key={token}
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        invoiceTemplate: settings.invoiceTemplate + ' ' + token,
                      })
                    }
                    className="px-2.5 py-1 rounded-md bg-parchment border border-rule font-mono text-xs text-oxblood hover:bg-rule/40"
                  >
                    {token}
                  </button>
                ))}
              </div>
              <textarea
                rows={12}
                value={settings.invoiceTemplate}
                onChange={(e) => setSettings({ ...settings, invoiceTemplate: e.target.value })}
                className="w-full p-4 rounded-xl border border-rule bg-paper font-mono text-xs sm:text-sm"
              />
            </div>

            <div className="p-6 rounded-2xl bg-white border border-rule space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    Pengarahan Chat Admin
                  </h2>
                  <p className="text-xs text-stone">
                    Muncul di halaman Kontak &amp; setelah Checkout selesai.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      chatChannels: [
                        ...settings.chatChannels,
                        {
                          id: `chat-${Date.now()}`,
                          app: 'whatsapp',
                          label: 'Chat WhatsApp Admin',
                          target: '6281234567890',
                          prefillInvoice: true,
                        },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full bg-parchment border border-rule text-xs font-medium"
                >
                  + Tambah Kanal Chat
                </button>
              </div>

              <div className="space-y-3">
                {settings.chatChannels.map((ch, idx) => (
                  <div
                    key={ch.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-parchment/50 border border-rule"
                  >
                    <select
                      value={ch.app}
                      onChange={(e) => {
                        const next = [...settings.chatChannels];
                        next[idx] = { ...ch, app: e.target.value as ChatAppType };
                        setSettings({ ...settings, chatChannels: next });
                      }}
                      className="sm:col-span-2 px-2.5 py-2 rounded-lg border border-rule bg-white text-xs"
                    >
                      <option value="whatsapp">WhatsApp</option>
                      <option value="telegram">Telegram</option>
                      <option value="instagram">Instagram</option>
                      <option value="line">LINE</option>
                      <option value="custom">Custom Link</option>
                    </select>
                    <input
                      type="text"
                      value={ch.label}
                      onChange={(e) => {
                        const next = [...settings.chatChannels];
                        next[idx] = { ...ch, label: e.target.value };
                        setSettings({ ...settings, chatChannels: next });
                      }}
                      className="sm:col-span-3 px-3 py-2 rounded-lg border border-rule bg-white text-xs"
                    />
                    <input
                      type="text"
                      value={ch.target}
                      onChange={(e) => {
                        const next = [...settings.chatChannels];
                        next[idx] = { ...ch, target: e.target.value };
                        setSettings({ ...settings, chatChannels: next });
                      }}
                      className="sm:col-span-4 px-3 py-2 rounded-lg border border-rule bg-white text-xs"
                    />
                    <label className="sm:col-span-2 flex items-center gap-1.5 text-xs">
                      <input
                        type="checkbox"
                        checked={ch.prefillInvoice}
                        onChange={(e) => {
                          const next = [...settings.chatChannels];
                          next[idx] = { ...ch, prefillInvoice: e.target.checked };
                          setSettings({ ...settings, chatChannels: next });
                        }}
                      />
                      Auto-isi Invoice
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          chatChannels: settings.chatChannels.filter((_, i) => i !== idx),
                        })
                      }
                      className="sm:col-span-1 text-stone hover:text-oxblood flex justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={saveSettings}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-oxblood text-paper font-medium hover:bg-ink"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Invoice &amp; Chat Admin</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: BANNER, KONTAK & PORTOFOLIO, SOSMED, DRIVE */}
        {tab === 'store' && (
          <div className="space-y-8">
            <div className="p-6 rounded-2xl bg-white border border-rule space-y-4">
              <h2 className="font-serif text-3xl font-bold text-ink">Identitas &amp; Banner Store</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Nama Toko</label>
                  <input
                    type="text"
                    value={settings.storeName}
                    onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Tagline</label>
                  <input
                    type="text"
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone mb-1">Deskripsi Banner</label>
                <textarea
                  rows={2}
                  value={settings.bannerDescription}
                  onChange={(e) => setSettings({ ...settings, bannerDescription: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                />
              </div>

              {/* Editable Right-Side Banner Image */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-medium text-stone">
                  Foto / Poster Kartu Banner Kanan (Kosongkan untuk pakai sampul teks bawaan)
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="url"
                    value={settings.bannerImage || ''}
                    onChange={(e) => setSettings({ ...settings, bannerImage: e.target.value })}
                    placeholder="Paste URL foto banner kanan..."
                    className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                  />
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-parchment border border-rule text-xs font-medium cursor-pointer hover:bg-rule/40">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await fileToDataUrl(file);
                        setSettings({ ...settings, bannerImage: url });
                      }}
                    />
                  </label>
                  {settings.bannerImage && (
                    <button
                      type="button"
                      onClick={() => setSettings({ ...settings, bannerImage: '' })}
                      className="px-3 py-2 rounded-xl border border-rule text-xs text-stone hover:text-oxblood"
                    >
                      Reset Default
                    </button>
                  )}
                </div>
                {settings.bannerImage && (
                  <div className="mt-2 flex items-center gap-3 p-2.5 rounded-xl bg-parchment/60 border border-rule">
                    <img
                      src={settings.bannerImage}
                      alt="Preview banner kanan"
                      className="w-16 h-20 object-cover rounded-lg border border-rule"
                    />
                    <div className="text-xs text-stone">
                      <p className="font-medium text-ink">Preview Banner Kanan siap disimpan</p>
                      <p>Jangan lupa klik tombol <strong>Simpan Pengaturan Toko</strong> di bawah.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Halaman Kontak Order & Portofolio */}
            <div className="p-6 rounded-2xl bg-white border border-rule space-y-4">
              <h2 className="font-serif text-2xl font-bold text-ink">
                Halaman Kontak Order &amp; Portofolio (/contact)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Judul Halaman Kontak</label>
                  <input
                    type="text"
                    value={settings.contactPage?.title || ''}
                    onChange={(e) => updateContactPage({ title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">Label Tombol Portofolio</label>
                  <input
                    type="text"
                    value={settings.contactPage?.portfolioLabel || ''}
                    onChange={(e) => updateContactPage({ portfolioLabel: e.target.value })}
                    placeholder="Contoh: Lihat Kumpulan Portofolio"
                    className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone mb-1">URL Portofolio</label>
                <input
                  type="url"
                  value={settings.contactPage?.portfolioUrl || ''}
                  onChange={(e) => updateContactPage({ portfolioUrl: e.target.value })}
                  placeholder="https://behance.net/... atau Google Drive Portofolio"
                  className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone mb-1">Bio / Syarat &amp; Ketentuan Order</label>
                <textarea
                  rows={3}
                  value={settings.contactPage?.bio || ''}
                  onChange={(e) => updateContactPage({ bio: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-medium text-stone">
                  Foto / Artwork Sisi Kanan Halaman Kontak
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="url"
                    value={settings.contactPage?.coverImage || ''}
                    onChange={(e) => updateContactPage({ coverImage: e.target.value })}
                    placeholder="Paste URL foto / artwork..."
                    className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-rule bg-paper text-sm"
                  />
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-parchment border border-rule text-xs font-medium cursor-pointer hover:bg-rule/40">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await fileToDataUrl(file);
                        updateContactPage({ coverImage: url });
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Social Media */}
            <div className="p-6 rounded-2xl bg-white border border-rule space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-ink">Social Media</h2>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      socialLinks: [
                        ...settings.socialLinks,
                        { id: `soc-${Date.now()}`, platform: 'Instagram', label: '@toko', url: 'https://instagram.com' },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full bg-parchment border border-rule text-xs font-medium"
                >
                  + Tambah Sosmed
                </button>
              </div>
              {settings.socialLinks.map((soc, idx) => (
                <div key={soc.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={soc.platform}
                    onChange={(e) => {
                      const next = [...settings.socialLinks];
                      next[idx] = { ...soc, platform: e.target.value };
                      setSettings({ ...settings, socialLinks: next });
                    }}
                    className="sm:col-span-3 px-3 py-2 rounded-xl border border-rule bg-paper text-xs"
                  />
                  <input
                    type="text"
                    value={soc.label}
                    onChange={(e) => {
                      const next = [...settings.socialLinks];
                      next[idx] = { ...soc, label: e.target.value };
                      setSettings({ ...settings, socialLinks: next });
                    }}
                    className="sm:col-span-3 px-3 py-2 rounded-xl border border-rule bg-paper text-xs"
                  />
                  <input
                    type="url"
                    value={soc.url}
                    onChange={(e) => {
                      const next = [...settings.socialLinks];
                      next[idx] = { ...soc, url: e.target.value };
                      setSettings({ ...settings, socialLinks: next });
                    }}
                    className="sm:col-span-5 px-3 py-2 rounded-xl border border-rule bg-paper text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        socialLinks: settings.socialLinks.filter((_, i) => i !== idx),
                      })
                    }
                    className="sm:col-span-1 text-stone hover:text-oxblood flex justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Google Drive Integration */}
            <div className="p-6 rounded-2xl bg-parchment/70 border border-rule space-y-4">
              <h2 className="font-serif text-2xl font-bold text-ink">
                Integrasi Google Drive Seller (Folder Per Invoice)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">
                    Nama Folder Utama Orderan di Drive
                  </label>
                  <input
                    type="text"
                    value={settings.driveMainFolderName}
                    onChange={(e) =>
                      setSettings({ ...settings, driveMainFolderName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-rule bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone mb-1">
                    Google Apps Script Web App URL
                  </label>
                  <input
                    type="url"
                    value={settings.driveScriptUrl}
                    onChange={(e) => setSettings({ ...settings, driveScriptUrl: e.target.value })}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full px-3.5 py-2 rounded-xl border border-rule bg-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={saveSettings}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-oxblood text-paper font-medium hover:bg-ink"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Pengaturan Toko</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <h2 className="font-serif text-3xl font-bold text-ink">Riwayat Order Masuk</h2>
            {orders.length === 0 ? (
              <p className="p-8 text-center rounded-2xl bg-white border border-rule text-stone text-sm">
                Belum ada order masuk.
              </p>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="p-5 rounded-2xl bg-white border border-rule space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs text-oxblood font-semibold">
                        {ord.invoiceNumber}
                      </span>
                      <h3 className="font-serif text-xl font-bold text-ink">
                        {ord.buyerName} ({ord.buyerContact})
                      </h3>
                      <p className="text-xs text-stone">
                        {ord.purchaseDate} • {ord.paymentMethodTitle} •{' '}
                        <strong>{formatIDR(ord.totalAmount)}</strong>
                      </p>
                    </div>
                    {ord.driveFolderUrl ? (
                      <a
                        href={ord.driveFolderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-700 text-white text-xs font-medium"
                      >
                        <span>Buka Folder Drive</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-parchment text-xs text-stone">
                        {ord.driveStatus}
                      </span>
                    )}
                  </div>
                  <pre className="p-3 rounded-xl bg-parchment/60 border border-rule font-mono text-xs whitespace-pre-wrap">
                    {ord.invoiceText}
                  </pre>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
