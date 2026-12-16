'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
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
  paymentMethods,
}: StorefrontClientProps) {
  const { addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar storeName={settings.storeName} />

      <main className="flex-1">
        {/* HERO / BANNER STORE */}
        <section
          ref={heroRef}
          className="relative overflow-hidden border-b border-rule bg-parchment/70"
        >
          <motion.div
            style={{ y: bannerY, opacity: bannerOpacity }}
            className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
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
                className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-ink leading-[1.08]"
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
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <a
                  href="#pricelist"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-oxblood text-paper font-medium text-sm hover:bg-ink transition-colors shadow-sm"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Lihat Pricelist</span>
                </a>
                <a
                  href="#payment"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-paper border border-rule text-ink font-medium text-sm hover:border-oxblood hover:text-oxblood transition-colors"
                >
                  <CreditCard className="w-4 h-4" aria-hidden="true" />
                  <span>Payment Method</span>
                </a>
                <a
                  href="#social"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-transparent border border-rule text-stone font-medium text-sm hover:text-ink hover:bg-paper transition-colors"
                >
                  <span>Social Media</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </motion.div>
            </div>

            {/* Editorial Book Visual Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, rotate: -1 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="lg:col-span-5"
            >
              <div className="relative mx-auto max-w-sm">
                <div className="absolute -inset-3 rounded-2xl bg-brass/15 rotate-2 border border-brass/30" />
                <div className="relative rounded-2xl overflow-hidden bg-paper border border-rule shadow-xl aspect-[4/5] flex flex-col justify-between p-7">
                  {settings.bannerImage ? (
                    <img
                      src={settings.bannerImage}
                      alt={settings.storeName}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <div className="absolute inset-y-0 left-0 w-4 bg-oxblood" />
                      <div className="pl-4 flex justify-between items-center text-xs uppercase tracking-[0.2em] text-stone">
                        <span>Katalog Desain</span>
                        <span>Edisi 2026</span>
                      </div>
                      <div className="pl-4 my-auto space-y-3">
                        <div className="w-12 h-0.5 bg-brass" />
                        <p className="font-serif text-3xl font-bold text-ink leading-tight">
                          {settings.storeName}
                        </p>
                        <p className="text-sm text-stone leading-relaxed">
                          Pilih layanan, isi format desain, unggah referensi ke Drive, dan terima invoice otomatis.
                        </p>
                      </div>
                      <div className="pl-4 pt-4 border-t border-rule flex items-center justify-between text-xs text-stone">
                        <span>{products.length} Layanan Tersedia</span>
                        <span className="font-serif italic text-oxblood">Siap Dipesan</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* PRICELIST SECTION */}
        <section id="pricelist" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-oxblood font-semibold mb-2">
                Daftar Harga &amp; Katalog
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ink">
                Pricelist Kurasi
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
            className="flex flex-wrap gap-2 mb-10"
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
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all min-h-[40px] ${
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

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-parchment/50 border border-rule">
              <p className="font-serif text-2xl text-ink mb-2">Belum ada item yang cocok</p>
              <p className="text-sm text-stone">
                Coba ubah kata kunci pencarian atau pilih kategori lain.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product, index) => (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3) }}
                  className="group rounded-2xl bg-white border border-rule overflow-hidden flex flex-col hover:shadow-lg hover:border-brass/60 transition-all duration-300"
                >
                  <Link href={`/product/${product.id}`} className="block relative aspect-[4/3] overflow-hidden bg-parchment">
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
                      <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-ink/80 text-paper text-[11px] font-medium backdrop-blur-sm">
                        {product.images.length} Foto
                      </span>
                    )}
                  </Link>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-oxblood">
                        {product.category}
                      </span>
                      <span className="font-serif text-lg font-bold text-ink">
                        {formatIDR(product.price)}
                      </span>
                    </div>

                    <Link href={`/product/${product.id}`} className="group-hover:text-oxblood transition-colors">
                      <h3 className="font-serif text-2xl font-semibold text-ink leading-snug mb-2">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-sm text-stone leading-relaxed line-clamp-3 mb-6 flex-1">
                      {product.description}
                    </p>

                    <div className="flex items-center gap-2.5 pt-4 border-t border-rule/80">
                      <Link
                        href={`/product/${product.id}`}
                        className="flex-1 inline-flex items-center justify-center py-2.5 px-4 rounded-full border border-rule text-sm font-medium text-ink hover:bg-parchment transition-colors min-h-[42px]"
                      >
                        Detail &amp; Galeri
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
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-oxblood text-paper text-sm font-medium hover:bg-ink transition-colors min-h-[42px]"
                        aria-label={`Tambah ${product.name} ke keranjang`}
                      >
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                        <span>+ Cart</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>

        {/* PAYMENT SECTION */}
        <section id="payment" className="border-t border-rule bg-parchment/60 py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl mb-12"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-oxblood font-semibold mb-2">
                Metode Pembayaran Resmi
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ink mb-3">
                Payment Section
              </h2>
              <p className="text-sm sm:text-base text-stone leading-relaxed">
                Pilih metode pembayaran yang tersedia di bawah ini saat melakukan checkout, lalu unggah bukti transfer Anda.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paymentMethods.map((method, idx) => (
                <motion.div
                  key={method.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: Math.min(idx * 0.08, 0.3) }}
                  className="rounded-2xl bg-white border border-rule p-6 flex flex-col justify-between shadow-sm"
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
                    <h3 className="font-serif text-2xl font-semibold text-ink mb-2">
                      {method.title}
                    </h3>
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
          </div>
        </section>
      </main>

      {/* SOCIAL MEDIA & FOOTER */}
      <footer id="social" className="border-t border-rule bg-ink text-paper py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between gap-10">
          <div className="max-w-md space-y-3">
            <h2 className="font-serif text-3xl font-semibold">{settings.storeName}</h2>
            <p className="text-sm text-paper/75 leading-relaxed">{settings.tagline}</p>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
              Social Media &amp; Kanal Resmi
            </h3>
            <div className="flex flex-wrap gap-3">
              {settings.socialLinks.map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-paper/20 text-sm text-paper hover:bg-paper hover:text-ink transition-colors"
                >
                  <span>
                    {soc.platform}: {soc.label}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
