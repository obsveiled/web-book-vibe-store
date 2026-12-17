'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  CreditCard,
  Search,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { BookPlaceholder } from '@/components/BookPlaceholder';
import { Navbar } from '@/components/Navbar';
import { useCart } from '@/context/CartContext';
import { formatIDR } from '@/lib/domain';
import type { PaymentMethod, Product, StoreSettings } from '@/types/store';

interface StorefrontClientProps {
  settings: StoreSettings;
  products: Product[];
  paymentMethods: PaymentMethod[];
}

export function StorefrontClient({
  settings,
  products,
}: StorefrontClientProps) {
  const { addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bannerY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const bannerOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['Semua', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'Semua' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar storeName={settings.storeName} />

      <main className="flex-1">
        {/* HERO / BANNER STORE */}
        <section
          ref={heroRef}
          className="relative overflow-hidden border-b border-rule bg-parchment/75"
        >
          <motion.div
            style={{ y: bannerY, opacity: bannerOpacity }}
            className="max-w-6xl mx-auto px-5 sm:px-6 py-10 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center"
          >
            <div className="lg:col-span-7 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-paper border border-rule text-xs font-medium tracking-wider uppercase text-oxblood"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{settings.tagline}</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08 }}
                className="font-serif text-3xl sm:text-6xl font-bold tracking-tight text-ink leading-[1.1]"
              >
                {settings.storeName}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.16 }}
                className="text-base sm:text-lg text-stone max-w-2xl leading-relaxed"
              >
                {settings.bannerDescription}
              </motion.p>

              {/* Navigation Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.24 }}
                className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1 sm:pt-2"
              >
                <a
                  href="#pricelist"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-oxblood text-paper font-medium text-sm hover:bg-ink transition-colors shadow-sm"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Lihat Pricelist</span>
                </a>
                <Link
                  href="/payment"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-paper border border-rule text-ink font-medium text-sm hover:border-oxblood hover:text-oxblood transition-colors"
                >
                  <CreditCard className="w-4 h-4" aria-hidden="true" />
                  <span>Payment Method</span>
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-transparent border border-rule text-stone font-medium text-sm hover:text-ink hover:bg-paper transition-colors"
                >
                  <span>Kontak &amp; Portofolio</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </motion.div>
            </div>

            {/* Cardbook / Notebook Visual Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, rotate: -1 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="lg:col-span-5"
            >
              <div className="relative mx-auto max-w-[260px] sm:max-w-sm">
                {/* Washi tape top accent */}
                <div
                  className="washi-tape absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-6 -rotate-2 z-20 rounded-sm shadow-xs"
                  aria-hidden="true"
                />
                <div className="absolute -inset-3 rounded-2xl bg-brass/15 rotate-2 border border-brass/30" />
                <div className="relative rounded-2xl overflow-hidden notebook-card-grid border border-rule shadow-xl aspect-[4/5] flex flex-col justify-between p-5 sm:p-7">
                  {settings.bannerImage ? (
                    <img
                      src={settings.bannerImage}
                      alt={settings.storeName}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      {/* Binder rings */}
                      <div className="absolute inset-y-6 left-2.5 flex flex-col justify-between z-10" aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((ring) => (
                          <span
                            key={ring}
                            className="w-3 h-3 rounded-full bg-parchment border border-stone/40 shadow-inner"
                          />
                        ))}
                      </div>
                      <div className="absolute inset-y-0 left-8 w-px bg-oxblood/25" aria-hidden="true" />

                      <div className="pl-7 flex justify-between items-center text-xs uppercase tracking-[0.2em] text-stone">
                        <span>Cardbook</span>
                        <span>Edisi 2026</span>
                      </div>
                      <div className="pl-7 my-auto space-y-3">
                        <div className="w-12 h-0.5 bg-brass" />
                        <p className="font-serif text-3xl font-bold text-ink leading-tight">
                          {settings.storeName}
                        </p>
                        <p className="text-sm text-stone leading-relaxed">
                          Pilih layanan, isi format order, unggah referensi ke Drive, dan terima invoice otomatis.
                        </p>
                      </div>
                      <div className="pl-7 pt-4 border-t border-rule flex items-center justify-between text-xs text-stone">
                        <span>{products.length} Item Pricelist</span>
                        <span className="font-serif italic text-oxblood">Open Order</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* PRICELIST SECTION */}
        <section id="pricelist" className="max-w-6xl mx-auto px-5 sm:px-6 py-12 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-oxblood font-semibold mb-2">
                Daftar Harga &amp; Layanan
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ink">
                Pricelist
              </h2>
            </div>

            <div className="relative w-full md:w-72">
              <Search
                className="w-4 h-4 text-stone absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau kategori..."
                aria-label="Cari produk di pricelist"
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-rule text-sm text-ink placeholder:text-stone/60 focus:outline-none focus:ring-2 focus:ring-oxblood"
              />
            </div>
          </motion.div>

          {/* Category Filter */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 mb-8 sm:mb-10 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible"
            role="tablist"
            aria-label="Filter kategori produk"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all min-h-[38px] sm:min-h-[40px] ${
                    active
                      ? 'bg-ink text-paper shadow-sm'
                      : 'bg-parchment text-stone hover:text-ink border border-rule'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </motion.div>

          {/* Cardbook-style Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-parchment/50 border border-rule">
              <p className="font-serif text-2xl text-ink mb-2">Belum ada item yang cocok</p>
              <p className="text-sm text-stone">
                Coba ubah kata kunci pencarian atau pilih kategori lain.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-7">
              {filteredProducts.map((product, index) => (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3) }}
                  className="group relative rounded-xl sm:rounded-2xl notebook-card-grid border border-rule overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-1 hover:border-brass/70 transition-all duration-300"
                >
                  <Link href={`/product/${product.id}`} className="block relative aspect-square sm:aspect-[4/3] overflow-hidden bg-parchment">
                    {product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <BookPlaceholder
                        title={product.name}
                        category={product.category}
                        className="w-full h-full"
                      />
                    )}
                    {product.images.length > 1 && (
                      <span className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-ink/80 text-paper text-[10px] sm:text-[11px] font-medium backdrop-blur-sm">
                        {product.images.length} Foto
                      </span>
                    )}
                  </Link>

                  <div className="p-3 sm:p-6 flex-1 flex flex-col">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 mb-1.5 sm:mb-2">
                      <span className="self-start max-w-full truncate px-2 py-0.5 sm:px-2.5 rounded-md bg-parchment border border-rule text-[9px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] font-semibold text-oxblood">
                        {product.category}
                      </span>
                      <span className="hidden sm:inline font-serif text-lg font-bold text-ink">
                        {formatIDR(product.price)}
                      </span>
                    </div>

                    <Link href={`/product/${product.id}`} className="group-hover:text-oxblood transition-colors">
                      <h3 className="font-serif text-[15px] sm:text-2xl font-semibold text-ink leading-snug line-clamp-2 mb-1 sm:mb-2">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="sm:hidden font-serif text-sm font-bold text-oxblood mb-2.5">
                      {formatIDR(product.price)}
                    </p>

                    <p className="hidden sm:block text-sm text-stone leading-relaxed line-clamp-3 mb-6 flex-1">
                      {product.description}
                    </p>

                    <div className="mt-auto flex items-center gap-1.5 sm:gap-2.5 pt-2.5 sm:pt-4 border-t border-rule/80">
                      <Link
                        href={`/product/${product.id}`}
                        className="flex-1 inline-flex items-center justify-center py-2 px-2 sm:py-2.5 sm:px-4 rounded-full border border-rule bg-white text-[11px] sm:text-sm font-medium text-ink hover:bg-parchment transition-colors min-h-[34px] sm:min-h-[42px]"
                      >
                        <span className="sm:hidden">Detail</span>
                        <span className="hidden sm:inline">Detail &amp; Galeri</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            productId: product.id,
                            name: product.name,
                            category: product.category,
                            price: product.price,
                            image: product.images[0],
                            quantity: 1,
                          })
                        }
                        className="inline-flex items-center justify-center gap-1 sm:gap-1.5 py-2 px-2.5 sm:py-2.5 sm:px-4 rounded-full bg-oxblood text-paper text-[11px] sm:text-sm font-medium hover:bg-ink transition-colors min-h-[34px] sm:min-h-[42px] shrink-0"
                        aria-label={`Tambah ${product.name} ke keranjang`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                        <span className="sm:hidden">+</span>
                        <span className="hidden sm:inline">+ Cart</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* COMPACT FOOTER */}
      <footer className="border-t border-rule bg-ink text-paper py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-serif text-2xl font-semibold">{settings.storeName}</h2>
            <p className="text-xs text-paper/70">{settings.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <Link href="/#pricelist" className="px-4 py-2 rounded-full border border-paper/20 hover:bg-paper hover:text-ink transition-colors">
              Pricelist
            </Link>
            <Link href="/payment" className="px-4 py-2 rounded-full border border-paper/20 hover:bg-paper hover:text-ink transition-colors">
              Payment Method
            </Link>
            <Link href="/contact" className="px-4 py-2 rounded-full border border-paper/20 hover:bg-paper hover:text-ink transition-colors">
              Kontak &amp; Portofolio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
