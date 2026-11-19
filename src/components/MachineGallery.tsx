import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { MachineImage } from '../data/mockData';
import { cn } from '../lib/format';

/**
 * Figma 6:2312 — hero com carrossel (swipe), legenda e dots.
 * Toque na foto abre o visualizador em tela cheia com miniaturas.
 */
export default function MachineGallery({ images, alt, className, children }: { images: MachineImage[]; alt: string; className?: string; children?: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  // Sincroniza o índice com o scroll-snap
  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };
  const goTo = (i: number) => {
    const el = trackRef.current;
    const next = (i + images.length) % images.length;
    el?.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    setIndex(next);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowRight') goTo(index + 1);
      if (e.key === 'ArrowLeft') goTo(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index]);

  return (
    <>
      <div className={cn('group relative overflow-hidden bg-n-900', className)}>
        <div ref={trackRef} onScroll={onScroll} className="flex h-full snap-x snap-mandatory overflow-x-auto scrollbar-hide">
          {images.map((img, i) => (
            <button key={img.src + i} type="button" onClick={() => setOpen(true)} className="relative h-full w-full shrink-0 snap-center" aria-label={`Ampliar foto ${i + 1}`}>
              <img src={img.src} alt={i === 0 ? alt : `${alt} — ${img.caption}`} className="size-full object-cover" draggable={false} />
              <span className="absolute bottom-4 left-4 rounded-full bg-[#0c160e]/45 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md">{img.caption}</span>
            </button>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <div className="pointer-events-none absolute bottom-5 right-4 flex items-center gap-1.5">
              {images.map((_, i) => (
                <span key={i} className={cn('h-1.5 rounded-full bg-white/60 transition-all', i === index ? 'w-4 bg-white' : 'w-1.5')} />
              ))}
            </div>
            <button type="button" onClick={() => goTo(index - 1)} className="icon-btn absolute left-3 top-1/2 hidden -translate-y-1/2 bg-white/90 opacity-0 transition-opacity group-hover:opacity-100 lg:grid" aria-label="Foto anterior">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => goTo(index + 1)} className="icon-btn absolute right-3 top-1/2 hidden -translate-y-1/2 bg-white/90 opacity-0 transition-opacity group-hover:opacity-100 lg:grid" aria-label="Próxima foto">
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
        <span className="pointer-events-none absolute right-4 top-4 hidden items-center gap-1 rounded-full bg-[#0c160e]/45 px-2.5 py-1 text-[11.5px] font-semibold text-white backdrop-blur lg:flex">
          <Expand className="size-3.5" /> {index + 1}/{images.length}
        </span>
        {children}
      </div>

      {/* Miniaturas (desktop) */}
      {images.length > 1 && (
        <div className="mt-2.5 hidden gap-2.5 lg:flex">
          {images.map((img, i) => (
            <button key={img.src + i} type="button" onClick={() => goTo(i)} className={cn('h-20 w-28 overflow-hidden rounded-xl border-2 transition-all', i === index ? 'border-green-500' : 'border-transparent opacity-70 hover:opacity-100')}>
              <img src={img.src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-modal="true" aria-label="Fotos da máquina" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[800] flex flex-col bg-n-950/95 backdrop-blur-sm" onClick={() => setOpen(false)}>
            <div className="flex items-center justify-between px-4 py-3 text-white" style={{ paddingTop: 'max(env(safe-area-inset-top), 12px)' }}>
              <span className="text-sm font-semibold">
                {index + 1} de {images.length} · {images[index].caption}
              </span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Fechar" className="icon-btn bg-white/10 text-white hover:bg-white/20">
                <X className="size-5" />
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-2" onClick={(e) => e.stopPropagation()}>
              <motion.img key={images[index].src} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} src={images[index].src} alt={alt} className="max-h-full max-w-full rounded-2xl object-contain" />
              {images.length > 1 && (
                <>
                  <button type="button" onClick={() => goTo(index - 1)} className="icon-btn absolute left-3 bg-white/15 text-white hover:bg-white/25" aria-label="Anterior">
                    <ChevronLeft className="size-5" />
                  </button>
                  <button type="button" onClick={() => goTo(index + 1)} className="icon-btn absolute right-3 bg-white/15 text-white hover:bg-white/25" aria-label="Próxima">
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}
            </div>
            <div className="flex justify-center gap-2 px-4 py-4 pb-safe" onClick={(e) => e.stopPropagation()}>
              {images.map((img, i) => (
                <button key={img.src + i} type="button" onClick={() => goTo(i)} className={cn('h-14 w-20 overflow-hidden rounded-lg border-2', i === index ? 'border-lime-500' : 'border-transparent opacity-60')}>
                  <img src={img.src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
