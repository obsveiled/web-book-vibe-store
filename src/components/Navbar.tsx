'use client';

import Link from 'next/link';
import { motion, useScroll, useSpring } from 'framer-motion';
import { BookMarked, Settings2, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface NavbarProps {
  storeName?: string;
}

export function Navbar({ storeName = 'Atelier Halaman' }: NavbarProps) {
  const { totalCount, openCart } = useCart();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur-md border-b border-rule">
      <motion.div
        style={{ scaleX }}
        className="h-[3px] bg-gradient-to-r from-oxblood via-brass to-oxblood origin-left"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-oxblood rounded-md px-1 py-1"
        >
          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-oxblood text-paper flex items-center justify-center shadow-sm group-hover:bg-ink transition-colors">
            <BookMarked className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-serif text-lg sm:text-2xl font-semibold tracking-tight text-ink truncate max-w-[165px] sm:max-w-none">
            {storeName}
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
          <Link
            href="/#pricelist"
            className="px-4 py-2 text-sm font-medium text-stone hover:text-oxblood rounded-full hover:bg-parchment transition-colors"
          >
            Pricelist
          </Link>
          <Link
            href="/payment"
            className="px-4 py-2 text-sm font-medium text-stone hover:text-oxblood rounded-full hover:bg-parchment transition-colors"
          >
            Payment
          </Link>
          <Link
            href="/contact"
            className="px-4 py-2 text-sm font-medium text-stone hover:text-oxblood rounded-full hover:bg-parchment transition-colors"
          >
            Kontak &amp; Portofolio
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-stone hover:text-ink border border-rule rounded-full hover:bg-parchment transition-colors min-h-[40px]"
            aria-label="Buka Admin Dashboard"
          >
            <Settings2 className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Admin</span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-ink text-paper hover:bg-oxblood rounded-full transition-colors min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-oxblood"
            aria-label={`Buka keranjang belanja, ${totalCount} item`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Cart</span>
            {totalCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-semibold rounded-full bg-brass text-ink">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile quick nav */}
      <nav
        aria-label="Navigasi mobile"
        className="md:hidden flex items-center justify-center gap-3.5 px-4 py-1.5 border-t border-rule/70 text-[11px] font-medium text-stone bg-paper/95"
      >
        <Link href="/#pricelist" className="hover:text-oxblood py-1">
          Pricelist
        </Link>
        <span aria-hidden="true" className="text-rule">•</span>
        <Link href="/payment" className="hover:text-oxblood py-1">
          Payment
        </Link>
        <span aria-hidden="true" className="text-rule">•</span>
        <Link href="/contact" className="hover:text-oxblood py-1">
          Kontak &amp; Portofolio
        </Link>
      </nav>
    </header>
  );
}
