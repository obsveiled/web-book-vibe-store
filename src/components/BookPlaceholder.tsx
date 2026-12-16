import { StickyNote } from 'lucide-react';

interface BookPlaceholderProps {
  title: string;
  category: string;
  className?: string;
}

export function BookPlaceholder({ title, category, className = '' }: BookPlaceholderProps) {
  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden notebook-card-grid p-5 text-ink border-b border-rule ${className}`}
      aria-label={`Kartu ilustrasi untuk ${title}`}
    >
      {/* Cardbook binder margin line */}
      <div className="absolute inset-y-0 left-0 w-3 bg-oxblood/90" />
      <div className="absolute inset-y-0 left-8 w-px bg-oxblood/20" />

      <div className="pl-6 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-stone font-semibold">
        <span>{category}</span>
        <StickyNote className="w-4 h-4 text-oxblood" aria-hidden="true" />
      </div>

      <div className="pl-6 my-auto py-4">
        <div className="w-8 h-0.5 bg-brass mb-3" />
        <p className="font-serif text-xl leading-snug font-semibold text-ink line-clamp-3">
          {title}
        </p>
      </div>

      <div className="pl-6 text-[10px] uppercase tracking-widest text-stone/80">
        Cardbook Item
      </div>
    </div>
  );
}
