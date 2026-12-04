import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category } from '../data/mockData';
import { useAppStore } from '../store/appStore';
import { cn } from '../lib/format';

interface Slide {
  image: string;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  category: 'Todos' | Category;
}

const slides: Slide[] = [
  {
    image: '/banners/tratores.webp',
    eyebrow: 'Oferta da semana',
    title: 'Tratores com até 20% de desconto',
    description: 'Reserve um trator para o preparo do solo e pague menos nas primeiras diárias.',
    cta: 'Ver tratores',
    category: 'Tratores',
  },
  {
    image: '/banners/pulverizadores.webp',
    eyebrow: 'Entrega grátis',
    title: 'Pulverizadores com frete por nossa conta',
    description: 'Nesta semana a entrega na sua propriedade sai sem custo adicional.',
    cta: 'Ver pulverizadores',
    category: 'Pulverizadores',
  },
  {
    image: '/banners/colheitadeiras.webp',
    eyebrow: 'Prontas para a safra',
    title: 'Colheitadeiras revisadas e disponíveis',
    description: 'Equipamentos com manutenção em dia para não parar durante a colheita.',
    cta: 'Ver colheitadeiras',
    category: 'Colheitadeiras',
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

  return (
    <div className="@container group relative h-48 w-full shrink-0 overflow-hidden rounded-2xl bg-[#172c23] lg:h-56">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 flex items-center px-4 pb-3 @min-[500px]:px-7"
        >
          <img src={slide.image} alt="" className="absolute inset-0 size-full object-cover object-[75%_center]" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,25,18,.94)_0%,rgba(10,25,18,.80)_34%,rgba(10,25,18,.60)_52%,transparent_77%)]" />
          <div className="relative z-10 w-[65%] max-w-md @min-[500px]:w-[54%]">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-white/90">{slide.eyebrow}</p>
            <h3 className="mt-1.5 font-display text-[18px] font-extrabold leading-tight text-white @min-[500px]:text-[22px] @min-[720px]:text-2xl">{slide.title}</h3>
            <p className="mt-1.5 hidden text-sm leading-relaxed text-white/90 @min-[700px]:block">{slide.description}</p>
            <button
              type="button"
              onClick={() => setSelectedCategory(slide.category)}
              className="btn btn-sm mt-2.5 bg-white text-n-900 hover:bg-white/90"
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
        className="icon-btn absolute right-14 bottom-3 z-20 hidden bg-white/90 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-white lg:flex"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => go(index + 1)}
        aria-label="Próximo banner"
        className="icon-btn absolute right-3 bottom-3 z-20 hidden bg-white/90 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-white lg:flex"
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
