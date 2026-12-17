'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  FolderHeart,
  Globe,
  MessageCircle,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { buildChatAdminUrl } from '@/lib/domain';
import type { StoreSettings } from '@/types/store';

interface ContactPageClientProps {
  settings: StoreSettings;
}

export function ContactPageClient({ settings }: ContactPageClientProps) {
  const cp = settings.contactPage || {
    title: settings.storeName,
    bio: settings.bannerDescription,
    portfolioUrl: '',
    portfolioLabel: 'Lihat Portofolio',
    coverImage: '',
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

        {/* Split-panel Editorial Contact & Portfolio Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="rounded-2xl sm:rounded-3xl overflow-hidden border border-rule bg-ink text-paper shadow-2xl grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Panel: Title, Bio/Terms, Portfolio, Icon Grid */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-6 sm:gap-8 border-b lg:border-b-0 lg:border-r border-paper/15">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-brass font-semibold">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Kontak Order &amp; Portofolio</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-wide text-paper leading-tight">
                {cp.title || settings.storeName}
              </h1>

              <p className="text-sm sm:text-base text-paper/80 leading-relaxed whitespace-pre-line">
                {cp.bio}
              </p>

              {cp.portfolioUrl && (
                <div className="pt-1">
                  <a
                    href={cp.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-oxblood text-paper text-sm font-medium hover:bg-brass hover:text-ink transition-colors"
                  >
                    <FolderHeart className="w-4 h-4" aria-hidden="true" />
                    <span>{cp.portfolioLabel || 'Lihat Portofolio'}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            {/* Social & Chat Admin Grid */}
            <div className="space-y-5 pt-4 border-t border-paper/15">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-brass font-semibold mb-3">
                  Social Media
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {settings.socialLinks.map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${soc.platform}: ${soc.label}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-paper/20 bg-paper/5 text-xs sm:text-sm text-paper hover:border-brass hover:bg-brass hover:text-ink transition-all"
                    >
                      <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{soc.platform}</span>
                      <span className="opacity-70 text-xs">({soc.label})</span>
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-brass font-semibold mb-3">
                  Kontak Admin Langsung
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {settings.chatChannels.map((ch) => (
                    <a
                      key={ch.id}
                      href={buildChatAdminUrl(ch, `Halo Admin ${settings.storeName}, saya ingin bertanya mengenai order.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-brass/50 bg-brass/15 text-xs sm:text-sm text-paper hover:bg-brass hover:text-ink transition-all"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{ch.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Featured Artwork / Editorial Cover */}
          <div className="lg:col-span-6 relative aspect-[4/3] sm:aspect-auto sm:min-h-[340px] lg:min-h-[540px] bg-parchment/10 flex items-center justify-center overflow-hidden">
            {cp.coverImage ? (
              <img
                src={cp.coverImage}
                alt={cp.title || settings.storeName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-12 text-center space-y-3">
                <p className="font-serif text-3xl text-brass">{settings.storeName}</p>
                <p className="text-xs text-paper/60 max-w-xs mx-auto">
                  Atur foto tampilan sisi kanan ini melalui Admin → Store, Sosmed &amp; Drive.
                </p>
              </div>
            )}
            <div
              className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-paper/10"
              aria-hidden="true"
            />
          </div>
        </motion.section>
      </main>
    </div>
  );
}
