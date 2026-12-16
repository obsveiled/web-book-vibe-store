'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCheck2,
  FolderCheck,
  ImagePlus,
  Loader2,
  MessageCircle,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useCart } from '@/context/CartContext';
import { buildChatAdminUrl, formatIDR } from '@/lib/domain';
import type {
  OrderRecord,
  PaymentMethod,
  Product,
  ProductFormatAnswer,
  StoreSettings,
  UploadedFilePayload,
} from '@/types/store';

interface CheckoutClientProps {
  settings: StoreSettings;
  products: Product[];
  paymentMethods: PaymentMethod[];
}

async function fileToPayload(file: File): Promise<UploadedFilePayload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64,
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function CheckoutClient({
  settings,
  products,
  paymentMethods,
}: CheckoutClientProps) {
  const { items, totalAmount, clearCart } = useCart();

  // Alur B: Step 1 (Payment & Bukti) -> Step 2 (Data & Format + Foto) -> Step 3 (Invoice & Chat Admin)
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1 state
  const [selectedPayId, setSelectedPayId] = useState<string>(paymentMethods[0]?.id || '');
  const [paymentProof, setPaymentProof] = useState<UploadedFilePayload | null>(null);
  const [paymentProofPreview, setPaymentProofPreview] = useState<string>('');

  // Step 2 state
  const [purchaseDate, setPurchaseDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [notes, setNotes] = useState('');

  // Per-product format answers & reference photos
  const [formatAnswers, setFormatAnswers] = useState<Record<string, Record<string, string>>>({});
  const [refPhotos, setRefPhotos] = useState<Record<string, UploadedFilePayload[]>>({});

  // Step 3 state
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [copiedInvoice, setCopiedInvoice] = useState(false);

  useEffect(() => {
    if (!selectedPayId && paymentMethods.length > 0) {
      setSelectedPayId(paymentMethods[0].id);
    }
  }, [paymentMethods, selectedPayId]);

  const cartProducts = useMemo(() => {
    return items.map((item) => {
      const full = products.find((p) => p.id === item.productId);
      return { item, full };
    });
  }, [items, products]);

  const selectedMethod = paymentMethods.find((m) => m.id === selectedPayId);

  const handlePaymentProofChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const payload = await fileToPayload(file);
    setPaymentProof(payload);
    setPaymentProofPreview(URL.createObjectURL(file));
    setErrorMsg('');
  };

  const handleRefPhotosChange = async (
    productId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const payloads = await Promise.all(files.map(fileToPayload));
    setRefPhotos((prev) => ({
      ...prev,
      [productId]: [...(prev[productId] || []), ...payloads],
    }));
  };

  const removeRefPhoto = (productId: string, index: number) => {
    setRefPhotos((prev) => ({
      ...prev,
      [productId]: (prev[productId] || []).filter((_, i) => i !== index),
    }));
  };

  const handleNextToFormat = () => {
    if (!selectedPayId) {
      setErrorMsg('Pilih metode pembayaran terlebih dahulu.');
      return;
    }
    if (!paymentProof) {
      setErrorMsg('Mohon unggah bukti pembayaran terlebih dahulu.');
      return;
    }
    setErrorMsg('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!buyerName.trim() || !buyerContact.trim()) {
      setErrorMsg('Nama dan Kontak wajib diisi.');
      return;
    }

    // Validate required per-product format fields
    for (const { item, full } of cartProducts) {
      if (!full) continue;
      for (const field of full.formatFields) {
        if (field.required && !(formatAnswers[item.productId]?.[field.label] || '').trim()) {
          setErrorMsg(`Field "${field.label}" pada ${item.name} wajib diisi.`);
          return;
        }
      }
      if (full.requiresReferencePhotos && (refPhotos[item.productId] || []).length === 0) {
        setErrorMsg(`Mohon unggah minimal 1 foto referensi untuk ${item.name}.`);
        return;
      }
    }

    const formatSubmissions: ProductFormatAnswer[] = items.map((item) => ({
      productId: item.productId,
      productName: item.name,
      answers: formatAnswers[item.productId] || {},
      referencePhotos: refPhotos[item.productId] || [],
    }));

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purchaseDate,
          buyerName,
          buyerContact,
          notes,
          items,
          paymentMethodId: selectedPayId,
          paymentProof,
          formatSubmissions,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error || 'Gagal memproses order.');
        return;
      }
      setCreatedOrder(data.order);
      clearCart();
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan saat mengirim order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyInvoice = async () => {
    if (!createdOrder) return;
    try {
      await navigator.clipboard.writeText(createdOrder.invoiceText);
      setCopiedInvoice(true);
      setTimeout(() => setCopiedInvoice(false), 2000);
    } catch {
      // ignore
    }
  };

  if (items.length === 0 && step !== 3) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar storeName={settings.storeName} />
        <main className="flex-1 max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
          <h1 className="font-serif text-4xl font-bold text-ink">Keranjang Kosong</h1>
          <p className="text-stone">
            Tambahkan produk dari Pricelist terlebih dahulu sebelum melakukan checkout.
          </p>
          <Link
            href="/#pricelist"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-oxblood text-paper font-medium hover:bg-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Pricelist</span>
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar storeName={settings.storeName} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {/* Stepper Header */}
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-oxblood font-semibold mb-2">
            Proses Pemesanan
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mb-6">
            Checkout &amp; Konfirmasi Order
          </h1>

          <div className="grid grid-cols-3 gap-3 text-xs sm:text-sm">
            {[
              { num: 1, label: '1. Payment & Bukti' },
              { num: 2, label: '2. Data & Format' },
              { num: 3, label: '3. Invoice & Admin' },
            ].map((s) => (
              <div
                key={s.num}
                className={`px-3 py-2.5 rounded-xl border font-medium text-center transition-colors ${
                  step === s.num
                    ? 'bg-oxblood text-paper border-oxblood'
                    : step > s.num
                    ? 'bg-parchment text-ink border-brass'
                    : 'bg-white text-stone border-rule'
                }`}
              >
                {s.label}
              </div>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
          >
            {errorMsg}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 1: PAYMENT & UPLOAD BUKTI PEMBAYARAN */}
          {step === 1 && (
            <motion.section
              key="step1"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="space-y-8"
            >
              {/* Ringkasan Total */}
              <div className="p-6 rounded-2xl bg-white border border-rule space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-ink">Ringkasan Belanja</h2>
                <div className="divide-y divide-rule/70">
                  {items.map((item) => (
                    <div key={item.productId} className="py-2.5 flex justify-between text-sm">
                      <span>
                        {item.name} <span className="text-stone">x{item.quantity}</span>
                      </span>
                      <span className="font-medium">{formatIDR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-rule flex justify-between items-center">
                  <span className="font-medium text-stone">Total Pembayaran</span>
                  <span className="font-serif text-3xl font-bold text-oxblood">
                    {formatIDR(totalAmount)}
                  </span>
                </div>
              </div>

              {/* Pilih Metode Payment */}
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  Pilih Metode Pembayaran
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {paymentMethods.map((method) => {
                    const active = selectedPayId === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setSelectedPayId(method.id)}
                        className={`text-left p-5 rounded-2xl border transition-all flex flex-col gap-3 ${
                          active
                            ? 'bg-white border-oxblood ring-2 ring-oxblood/20 shadow-sm'
                            : 'bg-parchment/50 border-rule hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-serif text-xl font-semibold text-ink">
                            {method.title}
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                              active ? 'bg-oxblood border-oxblood text-paper' : 'border-stone/40'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                          </span>
                        </div>
                        {method.image && (
                          <div className="w-full h-40 rounded-xl bg-paper border border-rule p-2 flex items-center justify-center">
                            <img
                              src={method.image}
                              alt={method.title}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <p className="text-xs sm:text-sm text-stone whitespace-pre-line">
                          {method.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Upload Bukti Pembayaran */}
              <div className="p-6 rounded-2xl bg-white border border-rule space-y-4">
                <div className="flex items-center gap-2">
                  <UploadCloud className="w-5 h-5 text-oxblood" aria-hidden="true" />
                  <h2 className="font-serif text-2xl font-semibold text-ink">
                    Konfirmasi &amp; Upload Bukti Pembayaran
                  </h2>
                </div>
                <p className="text-sm text-stone">
                  Bukti transfer ke <strong>{selectedMethod?.title || 'seller'}</strong> akan
                  otomatis tersimpan ke folder Google Drive pesanan Anda.
                </p>

                <label className="block cursor-pointer rounded-xl border-2 border-dashed border-rule hover:border-oxblood bg-parchment/40 p-6 text-center transition-colors">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handlePaymentProofChange}
                    className="sr-only"
                  />
                  {paymentProofPreview ? (
                    <div className="space-y-3">
                      <img
                        src={paymentProofPreview}
                        alt="Preview bukti pembayaran"
                        className="max-h-48 mx-auto rounded-lg border border-rule object-contain"
                      />
                      <p className="text-xs font-medium text-emerald-700 flex items-center justify-center gap-1.5">
                        <FileCheck2 className="w-4 h-4" />
                        <span>{paymentProof?.name} siap diunggah</span>
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5 text-stone">
                      <UploadCloud className="w-8 h-8 mx-auto text-oxblood" />
                      <p className="text-sm font-medium text-ink">
                        Klik untuk pilih foto bukti pembayaran
                      </p>
                      <p className="text-xs">JPG, PNG, atau PDF</p>
                    </div>
                  )}
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextToFormat}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-oxblood text-paper font-medium hover:bg-ink transition-colors shadow-sm"
                >
                  <span>Lanjut Isi Data &amp; Format Pembelian</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.section>
          )}

          {/* STEP 2: DATA PEMBELIAN, FORMAT PER PRODUK & UPLOAD FOTO REFERENSI */}
          {step === 2 && (
            <motion.form
              key="step2"
              onSubmit={handleSubmitOrder}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="space-y-8"
            >
              {/* Data Umum Pembeli */}
              <div className="p-6 rounded-2xl bg-white border border-rule space-y-5">
                <h2 className="font-serif text-2xl font-semibold text-ink">Data Pemesan</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="purchaseDate" className="block text-sm font-medium text-ink mb-1.5">
                      Tanggal Pembelian
                    </label>
                    <input
                      id="purchaseDate"
                      type="date"
                      value={purchaseDate}
                      onChange={(e) => setPurchaseDate(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-rule bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-oxblood"
                    />
                  </div>
                  <div>
                    <label htmlFor="buyerName" className="block text-sm font-medium text-ink mb-1.5">
                      Nama Lengkap / Panggilan <span className="text-oxblood">*</span>
                    </label>
                    <input
                      id="buyerName"
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Nama Anda"
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-rule bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-oxblood"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="buyerContact" className="block text-sm font-medium text-ink mb-1.5">
                    Kontak (No. HP / Username IG / Username Telegram / dll){' '}
                    <span className="text-oxblood">*</span>
                  </label>
                  <input
                    id="buyerContact"
                    type="text"
                    value={buyerContact}
                    onChange={(e) => setBuyerContact(e.target.value)}
                    placeholder="Contoh: 081234567890 atau @username_ig"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-rule bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-oxblood"
                  />
                </div>

                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-ink mb-1.5">
                    Catatan Tambahan
                  </label>
                  <textarea
                    id="notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Catatan umum untuk seller (opsional)"
                    className="w-full px-4 py-2.5 rounded-xl border border-rule bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-oxblood"
                  />
                </div>
              </div>

              {/* Format Pembelian per Produk + Upload Foto Referensi */}
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-ink">
                    Format Pembelian &amp; Foto Referensi
                  </h2>
                  <p className="text-sm text-stone mt-1">
                    Foto yang Anda unggah akan otomatis disatukan dengan bukti pembayaran ke dalam 1 folder Google Drive khusus invoice Anda.
                  </p>
                </div>

                {cartProducts.map(({ item, full }) => {
                  const fields = full?.formatFields || [];
                  const photos = refPhotos[item.productId] || [];
                  return (
                    <div
                      key={item.productId}
                      className="p-6 rounded-2xl bg-white border border-rule space-y-5"
                    >
                      <div className="flex items-center justify-between border-b border-rule pb-3">
                        <div>
                          <span className="text-[11px] uppercase tracking-wider text-oxblood font-semibold">
                            {item.category}
                          </span>
                          <h3 className="font-serif text-2xl font-semibold text-ink">
                            {item.name} (x{item.quantity})
                          </h3>
                        </div>
                      </div>

                      {fields.map((field) => {
                        const val = formatAnswers[item.productId]?.[field.label] || '';
                        const updateVal = (nextVal: string) =>
                          setFormatAnswers((prev) => ({
                            ...prev,
                            [item.productId]: {
                              ...(prev[item.productId] || {}),
                              [field.label]: nextVal,
                            },
                          }));

                        return (
                          <div key={field.id}>
                            <label className="block text-sm font-medium text-ink mb-1.5">
                              {field.label}{' '}
                              {field.required && <span className="text-oxblood">*</span>}
                            </label>
                            {field.type === 'textarea' ? (
                              <textarea
                                rows={3}
                                value={val}
                                onChange={(e) => updateVal(e.target.value)}
                                placeholder={field.placeholder}
                                required={field.required}
                                className="w-full px-4 py-2.5 rounded-xl border border-rule bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-oxblood"
                              />
                            ) : field.type === 'select' ? (
                              <select
                                value={val}
                                onChange={(e) => updateVal(e.target.value)}
                                required={field.required}
                                className="w-full px-4 py-2.5 rounded-xl border border-rule bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-oxblood"
                              >
                                <option value="">-- Pilih --</option>
                                {(field.options || []).map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={val}
                                onChange={(e) => updateVal(e.target.value)}
                                placeholder={field.placeholder}
                                required={field.required}
                                className="w-full px-4 py-2.5 rounded-xl border border-rule bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-oxblood"
                              />
                            )}
                          </div>
                        );
                      })}

                      {/* Upload Foto Referensi Buyer */}
                      <div className="pt-2">
                        <label className="block text-sm font-medium text-ink mb-1.5">
                          Upload Foto Referensi / Bahan Desain{' '}
                          {full?.requiresReferencePhotos && (
                            <span className="text-oxblood">*</span>
                          )}
                        </label>
                        {full?.referencePhotoHint && (
                          <p className="text-xs text-stone mb-2">{full.referencePhotoHint}</p>
                        )}

                        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-oxblood/60 bg-parchment/60 text-sm font-medium text-oxblood cursor-pointer hover:bg-parchment transition-colors">
                          <ImagePlus className="w-4 h-4" />
                          <span>Pilih Foto (bisa banyak)</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => handleRefPhotosChange(item.productId, e)}
                            className="sr-only"
                          />
                        </label>

                        {photos.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-3">
                            {photos.map((photo, idx) => (
                              <div
                                key={`${photo.name}-${idx}`}
                                className="relative w-24 h-24 rounded-xl overflow-hidden border border-rule bg-parchment group"
                              >
                                <img
                                  src={`data:${photo.mimeType};base64,${photo.base64}`}
                                  alt={photo.name}
                                  className="w-full h-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeRefPhoto(item.productId, idx)}
                                  aria-label={`Hapus ${photo.name}`}
                                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-ink/80 text-paper flex items-center justify-center hover:bg-oxblood"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-rule text-sm font-medium text-stone hover:text-ink transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Payment</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-oxblood text-paper font-medium hover:bg-ink transition-colors shadow-sm disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Mengunggah ke Drive &amp; Buat Invoice...</span>
                    </>
                  ) : (
                    <>
                      <span>Kirim &amp; Buat Invoice</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}

          {/* STEP 3: INVOICE OTOMATIS & PENGARAHAN CHAT ADMIN */}
          {step === 3 && createdOrder && (
            <motion.section
              key="step3"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="p-6 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-emerald-950">
                      Order Berhasil Dicatat!
                    </h2>
                    <p className="text-sm text-emerald-900/80">
                      No. Invoice: <strong>{createdOrder.invoiceNumber}</strong>
                    </p>
                  </div>
                </div>

                {createdOrder.driveFolderUrl ? (
                  <a
                    href={createdOrder.driveFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 transition-colors shrink-0"
                  >
                    <FolderCheck className="w-4 h-4" />
                    <span>Buka Folder Drive Invoice</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-emerald-200 text-xs text-emerald-800">
                    <FolderCheck className="w-3.5 h-3.5" />
                    <span>Bukti &amp; Foto tersimpan (Mode Preview Lokal)</span>
                  </span>
                )}
              </div>

              {/* Invoice Box Siap Copy */}
              <div className="p-6 rounded-2xl bg-white border border-rule space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-2xl font-semibold text-ink">
                    Invoice Orderan (Siap Copy)
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyInvoice}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-paper text-sm font-medium hover:bg-oxblood transition-colors"
                  >
                    {copiedInvoice ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>Invoice Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Invoice</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="p-5 rounded-xl bg-parchment/80 border border-rule font-mono text-xs sm:text-sm text-ink whitespace-pre-wrap overflow-x-auto leading-relaxed">
                  {createdOrder.invoiceText}
                </pre>
              </div>

              {/* Pengarahan Chat Admin */}
              <div className="p-6 rounded-2xl bg-parchment border border-rule space-y-4">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-oxblood" />
                  <h3 className="font-serif text-2xl font-semibold text-ink">
                    Langkah Terakhir: Chat Admin
                  </h3>
                </div>
                <p className="text-sm text-stone">
                  Salin invoice di atas, lalu klik salah satu aplikasi chat di bawah ini untuk mengirim konfirmasi ke Admin:
                </p>

                <div className="flex flex-wrap gap-3">
                  {settings.chatChannels.map((ch) => (
                    <a
                      key={ch.id}
                      href={buildChatAdminUrl(ch, createdOrder.invoiceText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-oxblood text-paper text-sm font-medium hover:bg-ink transition-colors shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{ch.label}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="text-center pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm font-medium text-oxblood hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Halaman Depan Store</span>
                </Link>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
