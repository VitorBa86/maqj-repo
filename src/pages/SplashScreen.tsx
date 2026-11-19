import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '../components/ui';

// Inline SVG components for the gears and logo to match Figma design exactly

const GearSVG = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg
    className={className}
    style={style}
    viewBox="0 0 200 200"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M100 30 L110 0 L120 30 Q135 22 145 15 L155 40 Q165 38 175 40 L170 65 Q180 75 185 85 L160 90 Q162 100 160 110 L185 115 Q180 128 170 138 L148 125 Q140 135 130 140 L135 165 Q122 172 110 172 L105 145 Q95 147 85 145 L80 172 Q68 168 58 160 L70 138 Q60 130 52 120 L28 130 Q20 118 18 105 L42 98 Q40 88 42 78 L18 72 Q22 58 32 48 L52 58 Q60 48 70 42 L60 18 Q72 12 85 12 L90 38 Q95 35 100 30Z"
    />
    <circle cx="100" cy="95" r="35" fill="white" opacity="0.3" />
  </svg>
);

export default function SplashScreen() {
  return (
    <AnimatePresence>
      <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
          style={{
            background: 'linear-gradient(160deg, var(--color-green-50) 0%, var(--color-green-100) 45%, var(--color-lime-50) 100%)',
          }}
        >
          {/* Decorative Gears - matching Figma positions */}

          {/* Top-left large gear (partially visible) */}
          <div className="absolute -top-12 -left-12 animate-spin-slow" style={{ opacity: 0.15 }}>
            <GearSVG className="w-52 h-52 text-maqja-green-700" />
          </div>

          {/* Top-left medium gear */}
          <div className="absolute top-24 -left-6 animate-spin-slow-reverse" style={{ opacity: 0.12 }}>
            <GearSVG className="w-28 h-28 text-maqja-green-600" />
          </div>

          {/* Bottom-right large gear */}
          <div className="absolute -bottom-8 -right-8 animate-spin-slow-reverse" style={{ opacity: 0.18 }}>
            <GearSVG className="w-44 h-44 text-maqja-orange-primary" />
          </div>

          {/* Bottom-right medium gear */}
          <div className="absolute bottom-28 -right-4 animate-spin-slow" style={{ opacity: 0.14 }}>
            <GearSVG className="w-32 h-32 text-maqja-orange-400" />
          </div>

          {/* Center Content */}
          <div className="flex flex-col items-center z-10 animate-pulse-gentle">
            {/* Logotipo oficial (inclui a assinatura "A máquina certa, quando você precisa") */}
            <Logo className="mb-10 h-auto w-[260px]" />

            {/* Subtitle */}
            <p className="text-[15px] font-medium text-center leading-relaxed max-w-[280px]" style={{ color: 'var(--color-green-800)' }}>
              Conectando quem tem a máquina{'\n'}
              <br />a quem precisa dela agora.
            </p>
          </div>

          {/* Loading dots at bottom */}
          <div className="absolute bottom-16 flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full animate-dot-pulse-1"
              style={{ backgroundColor: 'var(--color-green-500)' }}
            />
            <span
              className="w-2 h-2 rounded-full animate-dot-pulse-2"
              style={{ backgroundColor: 'var(--color-green-500)' }}
            />
            <span
              className="w-2 h-2 rounded-full animate-dot-pulse-3"
              style={{ backgroundColor: 'var(--color-green-500)' }}
            />
          </div>
      </motion.div>
    </AnimatePresence>
  );
}
