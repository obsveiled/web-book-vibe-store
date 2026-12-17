'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Copy, CreditCard } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import type { PaymentMethod, StoreSettings } from '@/types/store';

interface PaymentPageClientProps {
  settings: StoreSettings;
  paymentMethods: PaymentMethod[];
}

export function PaymentPageClient({ settings, paymentMethods }: PaymentPageClientProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar storeName={settings.storeName} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 py-8 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-stone hover:text-oxblood mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Halaman Utama</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl mb-8 sm:mb-12"
        >
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-oxblood font-semibold mb-2">
            <CreditCard className="w-4 h-4" aria-hidden="true" />
            <span>Metode Pembayaran Resmi</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink mb-2.5 sm:mb-3">
            Payment Method
          </h1>
          <p className="text-sm sm:text-base text-stone leading-relaxed">
            Berikut daftar metode pembayaran resmi {settings.storeName}. Setelah memilih produk di Pricelist, Anda dapat mengunggah bukti transfer pada halaman Checkout.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paymentMethods.map((method, idx) => (
            <motion.div
              key={method.id}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.08, 0.3) }}
              className="rounded-2xl bg-white border border-rule p-5 sm:p-6 flex flex-col justify-between shadow-sm"
            >
              <div>
                {method.image && (
                  <div className="mb-5 rounded-xl overflow-hidden border border-rule bg-paper aspect-square max-h-56 mx-auto flex items-center justify-center p-3">
                    <img
                      src={method.image}
                      alt={method.title}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                )}
                <h2 className="font-serif text-2xl font-semibold text-ink mb-2">
                  {method.title}
                </h2>
                <p className="text-sm text-stone leading-relaxed whitespace-pre-line">
                  {method.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(method.id, `${method.title}\n${method.description}`)}
                className="mt-5 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-rule text-xs font-medium text-ink hover:bg-parchment transition-colors min-h-[40px]"
              >
                {copiedId === method.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Detail Payment</span>
                  </>
                )}
              </button>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 p-6 rounded-2xl bg-parchment border border-rule flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink">Siap melakukan pemesanan?</h2>
            <p className="text-sm text-stone">Pilih produk dari Pricelist atau lanjutkan ke Checkout jika keranjang sudah terisi.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/#pricelist"
              className="px-5 py-2.5 rounded-full border border-rule bg-white text-sm font-medium text-ink hover:border-oxblood"
            >
              Lihat Pricelist
            </Link>
            <Link
              href="/checkout"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-oxblood text-paper text-sm font-medium hover:bg-ink"
            >
              <span>Buka Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
