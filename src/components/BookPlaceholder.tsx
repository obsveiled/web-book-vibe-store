import { BookOpen } from 'lucide-react';

interface BookPlaceholderProps {
  title: string;
  category: string;
  className?: string;
}

export function BookPlaceholder({ title, category, className = '' }: BookPlaceholderProps) {
  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-parchment p-5 text-ink border border-rule ${className}`}
      aria-label={`Sampul ilustrasi untuk ${title}`}
    >
      {/* Decorative book spine */}
      <div className="absolute inset-y-0 left-0 w-3 bg-oxblood/90" />
      <div className="absolute inset-y-0 left-3 w-px bg-brass/40" />

      <div className="pl-3 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-stone font-medium">
        <span>{category}</span>
        <BookOpen className="w-4 h-4 text-oxblood" aria-hidden="true" />
      </div>

      <div className="pl-3 my-auto py-4">
        <div className="w-8 h-px bg-brass mb-3" />
        <p className="font-serif text-xl leading-snug font-semibold text-ink line-clamp-3">
          {title}
        </p>
      </div>

      <div className="pl-3 text-[10px] uppercase tracking-widest text-stone/80">
        Edisi Kurasi
      </div>
    </div>
  );
}
