import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sprout, Tractor, Wheat } from 'lucide-react';
import type { ComponentType } from 'react';
import type { LucideProps } from 'lucide-react';
import type { Category } from '../data/mockData';
import { useAppStore } from '../store/appStore';
import { cn } from '../lib/format';

interface Slide {
  icon: ComponentType<LucideProps>;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  category: 'Todos' | Category;
  from: string;
  to: string;
}

const slides: Slide[] = [
  {
    icon: Tractor,
    eyebrow: 'Oferta da semana',
    title: 'Tratores com até 20% de desconto',
    description: 'Reserve um trator para o preparo do solo e pague menos nas primeiras diárias.',
    cta: 'Ver tratores',
    category: 'Tratores',
    from: 'from-green-600',
    to: 'to-green-800',
  },
  {
    icon: Sprout,
    eyebrow: 'Entrega grátis',
    title: 'Pulverizadores com frete por nossa conta',
    description: 'Nesta semana a entrega na sua propriedade sai sem custo adicional.',
    cta: 'Ver pulverizadores',
    category: 'Pulverizadores',
    from: 'from-[#0e7c7b]',
    to: 'to-green-900',
  },
  {
    icon: Wheat,
    eyebrow: 'Prontas para a safra',
    title: 'Colheitadeiras revisadas e disponíveis',
    description: 'Equipamentos com manutenção em dia para não parar durante a colheita.',
    cta: 'Ver colheitadeiras',
    category: 'Colheitadeiras',
    from: 'from-orange-600',
    to: 'to-orange-800',
  },
];

/** DS · Área de banners de promoção (estilo e-commerce), acima da grade de máquinas. */
export default function PromoBanner() {
  const [index, setIndex] = useState(0);
  const setSelectedCategory = useAppStore((s) => s.setSelectedCategory);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timer.current = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const go = (next: number) => {
    setIndex((next + slides.length) % slides.length);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
  };

  const slide = slides[index];
  const Icon = slide.icon;

  return (
    <div className="group relative h-40 w-full shrink-0 overflow-hidden rounded-2xl sm:h-44 lg:h-48">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className={cn('absolute inset-0 flex items-center bg-gradient-to-br px-6 sm:px-10', slide.from, slide.to)}
        >
          <Icon className="pointer-events-none absolute -right-6 -top-6 size-44 rotate-12 text-white/10 sm:size-56" strokeWidth={1.2} />
          <div className="relative z-10 max-w-md">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-white/70">{slide.eyebrow}</p>
            <h3 className="mt-1.5 font-display text-xl font-extrabold leading-tight text-white sm:text-2xl">{slide.title}</h3>
            <p className="mt-1.5 hidden text-sm leading-relaxed text-white/80 sm:block">{slide.description}</p>
            <button
              type="button"
              onClick={() => setSelectedCategory(slide.category)}
              className="btn btn-sm mt-4 bg-white text-n-900 hover:bg-white/90"
            >
              {slide.cta}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Setas (desktop, no hover) */}
      <button
        type="button"
        onClick={() => go(index - 1)}
        aria-label="Banner anterior"
        className="icon-btn absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 bg-white/90 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white lg:flex"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => go(index + 1)}
        aria-label="Próximo banner"
        className="icon-btn absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 bg-white/90 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white lg:flex"
      >
        <ChevronRight className="size-4" />
      </button>

      {/* Dots */}
      <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1.5">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Ir para o banner ${i + 1}`}
            className={cn('h-1.5 rounded-full bg-white/50 transition-all', i === index ? 'w-5 bg-white' : 'w-1.5')}
          />
        ))}
      </div>
    </div>
  );
}
