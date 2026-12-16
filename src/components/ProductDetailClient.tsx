'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  FileText,
  ImagePlus,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { BookPlaceholder } from '@/components/BookPlaceholder';
import { Navbar } from '@/components/Navbar';
import { useCart } from '@/context/CartContext';
import { formatIDR } from '@/lib/domain';
import type { Product } from '@/types/store';

interface ProductDetailClientProps {
  storeName: string;
  product: Product;
}

export function ProductDetailClient({ storeName, product }: ProductDetailClientProps) {
  const { addToCart } = useCart();
  const [activeImg, setActiveImg] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const images = product.images || [];
  const hasImages = images.length > 0;

  const prevImage = () => {
    setActiveImg((prev) => (prev - 1 + images.length) % images.length);
  };

  const nextImage = () => {
    setActiveImg((prev) => (prev + 1) % images.length);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar storeName={storeName} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <Link
          href="/#pricelist"
          className="inline-flex items-center gap-2 text-sm font-medium text-stone hover:text-oxblood mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Pricelist</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Multi-Photo Carousel */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-parchment border border-rule shadow-md">
              {hasImages ? (
                <AnimatePresence mode="wait">
                  <motion.img
                    key={images[activeImg]}
                    src={images[activeImg]}
                    alt={`${product.name} - foto ${activeImg + 1}`}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.28 }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
              ) : (
                <BookPlaceholder
                  title={product.name}
                  category={product.category}
                  className="w-full h-full"
                />
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-paper/90 border border-rule text-ink hover:bg-oxblood hover:text-paper flex items-center justify-center shadow transition-colors"
                    aria-label="Foto sebelumnya"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-paper/90 border border-rule text-ink hover:bg-oxblood hover:text-paper flex items-center justify-center shadow transition-colors"
                    aria-label="Foto berikutnya"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-ink/75 text-paper text-xs font-medium backdrop-blur-sm">
                    {activeImg + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    aria-label={`Pilih foto ${idx + 1}`}
                    className={`relative w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImg === idx
                        ? 'border-oxblood ring-2 ring-oxblood/20'
                        : 'border-rule opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details & Add to Cart */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div>
              <span className="inline-block text-xs uppercase tracking-[0.18em] font-semibold text-oxblood mb-2">
                {product.category}
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink leading-tight">
                {product.name}
              </h1>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-oxblood mt-3">
                {formatIDR(product.price)}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-rule">
              <h2 className="text-xs uppercase tracking-widest text-stone font-semibold mb-2">
                Deskripsi Layanan / Produk
              </h2>
              <p className="text-sm sm:text-base text-ink/90 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {/* Preview of Format Pembelian */}
            {(product.formatFields.length > 0 || product.requiresReferencePhotos) && (
              <div className="p-5 rounded-2xl bg-parchment/70 border border-rule space-y-3">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-oxblood font-semibold">
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Format yang Diisi Setelah Konfirmasi Bayar</span>
                </div>
                <ul className="space-y-1.5 text-sm text-stone">
                  {product.formatFields.map((f) => (
                    <li key={f.id} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-brass" />
                      <span>
                        {f.label} {f.required && <span className="text-oxblood">*</span>}
                      </span>
                    </li>
                  ))}
                  {product.requiresReferencePhotos && (
                    <li className="flex items-center gap-2 text-ink font-medium pt-1">
                      <ImagePlus className="w-4 h-4 text-oxblood" aria-hidden="true" />
                      <span>Upload Foto Referensi (otomatis masuk folder Drive orderan)</span>
                    </li>
                  )}
                </ul>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="inline-flex items-center border border-rule rounded-full bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-ink hover:text-oxblood"
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-10 h-10 flex items-center justify-center text-ink hover:text-oxblood"
                  aria-label="Tambah jumlah"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  addToCart({
                    productId: product.id,
                    name: product.name,
                    category: product.category,
                    price: product.price,
                    image: product.images[0],
                    quantity,
                  })
                }
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-full bg-oxblood text-paper font-medium hover:bg-ink transition-colors shadow-sm min-h-[48px]"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>Add to Cart — {formatIDR(product.price * quantity)}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
