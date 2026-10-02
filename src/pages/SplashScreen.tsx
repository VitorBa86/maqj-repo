import { motion, AnimatePresence } from 'framer-motion';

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

const TractorIcon = () => (
  <svg width="48" height="36" viewBox="0 0 60 44" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Tractor body */}
    <rect x="10" y="10" width="30" height="16" rx="3" fill="#2d8c3c" />
    <rect x="5" y="16" width="12" height="10" rx="2" fill="#266e2e" />
    {/* Hood/Engine */}
    <rect x="35" y="14" width="15" height="8" rx="2" fill="#2d8c3c" />
    {/* Exhaust */}
    <rect x="44" y="8" width="3" height="8" rx="1.5" fill="#266e2e" />
    {/* Cabin window */}
    <rect x="14" y="12" width="10" height="8" rx="2" fill="#e8f5e9" opacity="0.8" />
    {/* Back wheel (large) */}
    <circle cx="16" cy="32" r="11" fill="#1a5c24" />
    <circle cx="16" cy="32" r="7" fill="#266e2e" />
    <circle cx="16" cy="32" r="3" fill="#e8f5e9" />
    {/* Front wheel (small) */}
    <circle cx="44" cy="32" r="7" fill="#1a5c24" />
    <circle cx="44" cy="32" r="4.5" fill="#266e2e" />
    <circle cx="44" cy="32" r="2" fill="#e8f5e9" />
  </svg>
);

const LogoGear = () => (
  <svg width="56" height="56" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M60 15 L66 2 L72 15 Q82 10 90 6 L95 20 Q103 18 110 22 L105 36 Q112 44 116 52 L102 56 Q104 64 102 72 L116 76 Q112 86 104 94 L92 84 Q85 92 76 96 L80 110 Q70 115 60 115 L58 100 Q50 102 42 100 L40 115 Q30 112 22 104 L32 94 Q24 86 18 76 L4 80 Q2 68 4 58 L18 54 Q16 46 20 36 L6 28 Q12 18 22 12 L30 22 Q38 16 48 14 L46 2 Q54 0 60 2 Z"
      fill="#2d8c3c"
    />
    <circle cx="60" cy="60" r="30" fill="#e8f5e9" />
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
            background: 'linear-gradient(160deg, #eef6e6 0%, #ddefd1 30%, #e8f5e0 60%, #f0f8e8 100%)',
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
            {/* Logo: Gear + Tractor + Text */}
            <div className="flex items-center gap-3 mb-2">
              {/* Gear with Tractor inside */}
              <div className="relative">
                <LogoGear />
                <div className="absolute inset-0 flex items-center justify-center">
                  <TractorIcon />
                </div>
              </div>

              {/* MaqJá Text */}
              <div className="flex flex-col">
                <h1 className="text-4xl font-extrabold tracking-tight leading-none" style={{ fontFamily: 'Poppins, sans-serif' }}>
                  <span className="text-maqja-green-primary">Maq</span>
                  <span className="text-maqja-orange-primary">Já</span>
                </h1>
              </div>
            </div>

            {/* Tagline - below logo */}
            <p
              className="text-[10px] font-medium tracking-widest uppercase mt-0 mb-10"
              style={{ color: '#5a7d4a', letterSpacing: '0.08em' }}
            >
              A MÁQUINA CERTA, QUANDO VOCÊ PRECISA
            </p>

            {/* Subtitle */}
            <p className="text-sm text-center leading-relaxed max-w-[260px]" style={{ color: '#4a6b3a' }}>
              Conectando quem tem a máquina{'\n'}
              <br />a quem precisa dela agora.
            </p>
          </div>

          {/* Loading dots at bottom */}
          <div className="absolute bottom-16 flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full animate-dot-pulse-1"
              style={{ backgroundColor: '#b0c9a0' }}
            />
            <span
              className="w-2 h-2 rounded-full animate-dot-pulse-2"
              style={{ backgroundColor: '#b0c9a0' }}
            />
            <span
              className="w-2 h-2 rounded-full animate-dot-pulse-3"
              style={{ backgroundColor: '#b0c9a0' }}
            />
          </div>
      </motion.div>
    </AnimatePresence>
  );
}
