'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatIDR } from '@/lib/domain';

export function CartDrawer() {
  const { items, isOpen, totalAmount, closeCart, updateQty, removeItem } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Keranjang Belanja"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-paper border-l border-rule shadow-2xl flex flex-col"
          >
            <div className="px-6 py-5 border-b border-rule flex items-center justify-between bg-parchment/60">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-oxblood" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-semibold text-ink">Keranjang Anda</h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="w-10 h-10 rounded-full flex items-center justify-center text-stone hover:text-ink hover:bg-rule/40 transition-colors"
                aria-label="Tutup keranjang"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-parchment border border-rule flex items-center justify-center mb-4 text-stone">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="font-serif text-xl text-ink mb-1">Keranjang masih kosong</p>
                  <p className="text-sm text-stone max-w-xs">
                    Pilih layanan atau produk dari Pricelist untuk mulai memesan.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.productId}
                    className="p-4 rounded-xl bg-white border border-rule flex gap-4 items-start"
                  >
                    <div className="w-16 h-20 rounded-lg overflow-hidden bg-parchment border border-rule shrink-0 flex items-center justify-center">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-serif text-xs text-center px-1 text-stone">
                          {item.category}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-oxblood font-medium">
                        {item.category}
                      </p>
                      <h3 className="font-serif text-lg font-semibold text-ink leading-snug truncate">
                        {item.name}
                      </h3>
                      <p className="text-sm font-medium text-stone mt-0.5">
                        {formatIDR(item.price)}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-rule rounded-full bg-parchment/60">
                          <button
                            type="button"
                            onClick={() => updateQty(item.productId, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center text-ink hover:text-oxblood"
                            aria-label={`Kurangi jumlah ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-sm font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.productId, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-ink hover:text-oxblood"
                            aria-label={`Tambah jumlah ${item.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="p-2 text-stone hover:text-oxblood rounded-lg transition-colors"
                          aria-label={`Hapus ${item.name} dari keranjang`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-rule bg-parchment/80 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-stone">Total Estimasi</span>
                  <span className="font-serif text-2xl font-bold text-ink">
                    {formatIDR(totalAmount)}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-oxblood text-paper font-medium hover:bg-ink transition-colors shadow-sm"
                >
                  <span>Checkout &amp; Pembayaran</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
