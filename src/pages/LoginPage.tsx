import { useState, useCallback } from 'react';

import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, Phone } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

// -- Zod Schema -----------------------------------------------------------
const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'E-mail é obrigatório')
    .email('E-mail inválido')
    // XSS sanitization
    .transform((val) =>
      val
        .replace(/[<>]/g, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+=/gi, '')
        .trim()
    ),
  password: z
    .string()
    .min(8, 'A senha deve ter no mínimo 8 caracteres')
    .max(64, 'Senha muito longa'),
});

type LoginFormData = z.infer<typeof loginSchema>;

// ÔöÇÔöÇ Inline SVG Components ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ

const LogoGear = () => (
  <svg width="36" height="36" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M60 15 L66 2 L72 15 Q82 10 90 6 L95 20 Q103 18 110 22 L105 36 Q112 44 116 52 L102 56 Q104 64 102 72 L116 76 Q112 86 104 94 L92 84 Q85 92 76 96 L80 110 Q70 115 60 115 L58 100 Q50 102 42 100 L40 115 Q30 112 22 104 L32 94 Q24 86 18 76 L4 80 Q2 68 4 58 L18 54 Q16 46 20 36 L6 28 Q12 18 22 12 L30 22 Q38 16 48 14 L46 2 Q54 0 60 2 Z"
      fill="#2d8c3c"
    />
    <circle cx="60" cy="60" r="30" fill="#e8f5e9" />
  </svg>
);

const LogoGearLarge = () => (
  <svg width="64" height="64" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M60 15 L66 2 L72 15 Q82 10 90 6 L95 20 Q103 18 110 22 L105 36 Q112 44 116 52 L102 56 Q104 64 102 72 L116 76 Q112 86 104 94 L92 84 Q85 92 76 96 L80 110 Q70 115 60 115 L58 100 Q50 102 42 100 L40 115 Q30 112 22 104 L32 94 Q24 86 18 76 L4 80 Q2 68 4 58 L18 54 Q16 46 20 36 L6 28 Q12 18 22 12 L30 22 Q38 16 48 14 L46 2 Q54 0 60 2 Z"
      fill="#ffffff"
    />
    <circle cx="60" cy="60" r="30" fill="rgba(255,255,255,0.2)" />
  </svg>
);

const TractorIconSmall = () => (
  <svg width="22" height="16" viewBox="0 0 60 44" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="30" height="16" rx="3" fill="#2d8c3c" />
    <rect x="5" y="16" width="12" height="10" rx="2" fill="#266e2e" />
    <rect x="35" y="14" width="15" height="8" rx="2" fill="#2d8c3c" />
    <rect x="44" y="8" width="3" height="8" rx="1.5" fill="#266e2e" />
    <rect x="14" y="12" width="10" height="8" rx="2" fill="#e8f5e9" opacity="0.8" />
    <circle cx="16" cy="32" r="11" fill="#1a5c24" />
    <circle cx="16" cy="32" r="7" fill="#266e2e" />
    <circle cx="16" cy="32" r="3" fill="#e8f5e9" />
    <circle cx="44" cy="32" r="7" fill="#1a5c24" />
    <circle cx="44" cy="32" r="4.5" fill="#266e2e" />
    <circle cx="44" cy="32" r="2" fill="#e8f5e9" />
  </svg>
);

const TractorIconLarge = () => (
  <svg width="36" height="26" viewBox="0 0 60 44" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="10" width="30" height="16" rx="3" fill="#ffffff" />
    <rect x="5" y="16" width="12" height="10" rx="2" fill="rgba(255,255,255,0.8)" />
    <rect x="35" y="14" width="15" height="8" rx="2" fill="#ffffff" />
    <rect x="44" y="8" width="3" height="8" rx="1.5" fill="rgba(255,255,255,0.8)" />
    <rect x="14" y="12" width="10" height="8" rx="2" fill="rgba(255,255,255,0.4)" />
    <circle cx="16" cy="32" r="11" fill="rgba(255,255,255,0.4)" />
    <circle cx="16" cy="32" r="7" fill="rgba(255,255,255,0.8)" />
    <circle cx="16" cy="32" r="3" fill="#ffffff" />
    <circle cx="44" cy="32" r="7" fill="rgba(255,255,255,0.4)" />
    <circle cx="44" cy="32" r="4.5" fill="rgba(255,255,255,0.8)" />
    <circle cx="44" cy="32" r="2" fill="#ffffff" />
  </svg>
);

// -- Login Page Component -------------------------------------------------

export default function LoginPage({ onLogin }: { onLogin: () => void }) {

  const { login } = useAuthStore();

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [loginError, setLoginError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  });

  // Rate-limited submit handler
  const onSubmit = useCallback(
    async (data: LoginFormData) => {
      if (rateLimited || isSubmitting) return;

      setLoginError('');
      setIsSubmitting(true);
      setRateLimited(true);

      try {
        const success = await login(data.email, data.password);

        if (success) {
          onLogin();
        } else {
          setLoginError('Credenciais incorretas. Tente admin@gmail.com / admin123');
        }
      } catch {
        setLoginError('Erro ao conectar. Tente novamente.');
      } finally {
        setIsSubmitting(false);
        // Rate limiting: disable button for 1 second after click
        setTimeout(() => setRateLimited(false), 1000);
      }
    },
    [rateLimited, isSubmitting, login, onLogin]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen w-full flex bg-white lg:bg-gray-50"
    >
      {/* -- Desktop Split: Left Banner -------------------- */}
      <div className="hidden lg:flex lg:flex-1 relative bg-[#1a5c24] overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[#2d8c3c] to-[#14532d]" />
        <img 
          src="/map-bg.jpg" 
          alt="Background" 
          className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-20" 
        />
        
        <div className="relative z-10 p-12 text-white max-w-xl">
          <div className="flex items-center gap-4 mb-8">
            <div className="relative">
              <LogoGearLarge />
              <div className="absolute inset-0 flex items-center justify-center">
                <TractorIconLarge />
              </div>
            </div>
            <span
              className="text-4xl font-extrabold tracking-tight"
              style={{ fontFamily: 'Poppins, sans-serif' }}
            >
              Maq<span className="text-[#e87c1e]">Já</span>
            </span>
          </div>
          
          <h1 className="text-4xl font-bold mb-6 leading-tight">
            Compartilhe e alugue máquinas agrícolas com segurança.
          </h1>
          <p className="text-[#bbf7d0] text-lg leading-relaxed mb-8">
            A plataforma MaqJá conecta proprietários de equipamentos a produtores rurais, otimizando o uso do maquinário na sua região.
          </p>

        </div>
      </div>

      {/* -- Right Split: Login Form ----------------------- */}
      <div className="flex-1 flex items-center justify-center w-full">
        <div className="w-full max-w-md mx-auto px-6 py-8 sm:px-8 sm:py-10">
          
          {/* Logo only visible on mobile */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="relative">
              <LogoGear />
              <div className="absolute inset-0 flex items-center justify-center">
                <TractorIconSmall />
              </div>
            </div>
            <span
              className="text-xl font-extrabold tracking-tight"
              style={{ fontFamily: 'Poppins, sans-serif' }}
            >
              <span className="text-[#2d8c3c]">Maq</span>
              <span className="text-[#e87c1e]">Já</span>
            </span>
          </div>

          {/* Heading */}
          <h1
            className="text-2xl font-bold text-gray-900 mb-1"
            style={{ fontFamily: 'Poppins, sans-serif' }}
          >
            Bem-vindo de volta
          </h1>
          <p className="text-sm text-gray-500 mb-8 leading-relaxed">
            Entre para encontrar máquinas agrícolas disponível perto da sua propriedade.
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            
            {/* Email Field */}
            <div className="mb-5">
              <label
                htmlFor="login-email"
                className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2"
              >
                E-mail ou Telefone
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                  <Mail className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  placeholder="seu@gmail.com"
                  autoComplete="email"
                  style={{ paddingLeft: '2.75rem' }}
                  {...register('email')}
                  className={`w-full h-12 pr-4 text-sm rounded-xl border bg-gray-50 outline-none transition-all duration-200 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-[#2d8c3c]/20 focus:border-[#2d8c3c] ${
                    errors.email
                      ? 'border-red-400 focus:ring-red-200 focus:border-red-400'
                      : 'border-gray-200'
                  }`}
                />
              </div>
              {errors.email && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-red-500 mt-1.5 ml-1"
                >
                  {errors.email.message}
                </motion.p>
              )}
            </div>

            {/* Password Field */}
            <div className="mb-4">
              <label
                htmlFor="login-password"
                className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2"
              >
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                  <Lock className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{ paddingLeft: '2.75rem' }}
                  {...register('password')}
                  className={`w-full h-12 pr-12 text-sm rounded-xl border bg-gray-50 outline-none transition-all duration-200 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-[#2d8c3c]/20 focus:border-[#2d8c3c] ${
                    errors.password
                      ? 'border-red-400 focus:ring-red-200 focus:border-red-400'
                      : 'border-gray-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-red-500 mt-1.5 ml-1"
                >
                  {errors.password.message}
                </motion.p>
              )}
            </div>

            {/* Forgot Password */}
            <div className="flex justify-center mb-6">
              <button
                type="button"
                className="text-sm text-gray-500 hover:text-[#2d8c3c] transition-colors font-medium"
              >
                Esqueci minha senha
              </button>
            </div>

            {/* Login Error */}
            {loginError && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 text-center"
              >
                {loginError}
              </motion.div>
            )}

            {/* Submit Button */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={isSubmitting || rateLimited}
              className="w-full h-12 rounded-xl text-white text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-[#2d8c3c]/25 active:scale-[0.98]"
              style={{
                background: isSubmitting || rateLimited
                  ? '#5fa66d'
                  : 'linear-gradient(135deg, #2d8c3c 0%, #34a145 100%)',
              }}
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </button>
          </form>

          {/* -- Divider ----------------------------------- */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">ou continue com</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* -- Social Login Buttons ---------------------- */}
          <div className="flex gap-3">
            <button
              type="button"
              className="flex-1 h-11 rounded-xl border border-gray-200 bg-white flex items-center justify-center gap-2 text-sm text-gray-600 font-medium hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 active:scale-[0.98]"
            >
              <Phone className="w-4 h-4" />
              Telefone
            </button>
            <button
              type="button"
              className="flex-1 h-11 rounded-xl border border-gray-200 bg-white flex items-center justify-center gap-2 text-sm text-gray-600 font-medium hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 active:scale-[0.98]"
            >
              <Mail className="w-4 h-4" />
              E-mail
            </button>
          </div>

          {/* -- Register Link ----------------------------- */}
          <p className="text-center text-sm text-gray-500 mt-8">
            Ainda não tem conta?{' '}
            <button
              type="button"
              className="text-[#2d8c3c] font-semibold hover:underline transition-all"
            >
              Criar conta
            </button>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
