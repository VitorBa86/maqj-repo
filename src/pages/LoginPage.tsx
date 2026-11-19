import { useState, useCallback } from 'react';

import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, Phone } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Logo } from '../components/ui';
import RegisterPage from './RegisterPage';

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

// -- Login Page Component -------------------------------------------------

export default function LoginPage({ onLogin }: { onLogin: () => void }) {

  const { login } = useAuthStore();
  const [creatingAccount, setCreatingAccount] = useState(false);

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

  if (creatingAccount) return <RegisterPage onBack={() => setCreatingAccount(false)} onDone={onLogin} />;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex min-h-screen w-full bg-white lg:bg-n-50"
    >
      {/* -- Desktop Split: Left Banner -------------------- */}
      <div className="hidden lg:flex lg:flex-1 relative bg-green-800 overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(900px_520px_at_85%_10%,rgb(147_190_55/0.35),transparent_60%),linear-gradient(160deg,var(--color-green-800),var(--color-green-900))]" />
        <img
          src="/hero.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-20"
        />

        <div className="relative z-10 p-12 text-white max-w-xl">
          <Logo light className="mb-10 h-auto w-[300px]" />

          <h1 className="mb-6 font-display text-[40px] font-extrabold leading-[1.15] tracking-[-0.02em] text-white">
            Compartilhe e alugue máquinas agrícolas com segurança.
          </h1>
          <p className="mb-8 text-lg leading-relaxed text-white/75">
            A plataforma MaqJá conecta proprietários de equipamentos a produtores rurais, otimizando o uso do maquinário na sua região.
          </p>

        </div>
      </div>

      {/* -- Right Split: Login Form ----------------------- */}
      <div className="flex-1 flex items-center justify-center w-full">
        <div className="w-full max-w-md mx-auto px-6 py-8 sm:px-8 sm:py-10">

          {/* Logo only visible on mobile */}
          <Logo className="mb-8 h-auto w-[180px] lg:hidden" />

          {/* Heading */}
          <h1 className="mb-1 font-display text-xl font-bold text-n-900 lg:text-2xl">
            Bem-vindo de volta
          </h1>
          <p className="mb-8 text-sm leading-relaxed text-n-600">
            Entre para encontrar máquinas agrícolas disponíveis perto da sua propriedade.
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>

            {/* Email Field */}
            <div className="mb-5">
              <label
                htmlFor="login-email"
                className="label"
              >
                E-mail ou Telefone
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                  <Mail className="size-[18px] text-n-500" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  placeholder="seu@gmail.com"
                  autoComplete="email"
                  style={{ paddingLeft: '2.75rem' }}
                  {...register('email')}
                  aria-invalid={errors.email ? true : undefined}
                  className="input pr-4"
                />
              </div>
              {errors.email && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1.5 ml-1 text-[12.5px] text-danger-500"
                >
                  {errors.email.message}
                </motion.p>
              )}
            </div>

            {/* Password Field */}
            <div className="mb-4">
              <label
                htmlFor="login-password"
                className="label"
              >
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                  <Lock className="size-[18px] text-n-500" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{ paddingLeft: '2.75rem' }}
                  {...register('password')}
                  aria-invalid={errors.password ? true : undefined}
                  className="input pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-n-500 transition-colors hover:text-n-800"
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
                  className="mt-1.5 ml-1 text-[12.5px] text-danger-500"
                >
                  {errors.password.message}
                </motion.p>
              )}
            </div>

            {/* Forgot Password */}
            <div className="mb-6 flex justify-end">
              <button
                type="button"
                className="text-sm font-medium text-n-700 transition-colors hover:text-green-500"
              >
                Esqueci minha senha
              </button>
            </div>

            {/* Login Error */}
            {loginError && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 rounded-lg bg-danger-50 px-4 py-3 text-center text-sm text-danger-700"
              >
                {loginError}
              </motion.div>
            )}

            {/* Submit Button */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={isSubmitting || rateLimited}
              className="btn btn-primary btn-lg w-full"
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
            <div className="h-px flex-1 bg-n-200" />
            <span className="text-xs font-medium text-n-500">ou continue com</span>
            <div className="h-px flex-1 bg-n-200" />
          </div>

          {/* -- Social Login Buttons ---------------------- */}
          <div className="flex gap-3">
            <button
              type="button"
              className="btn btn-neutral flex-1"
            >
              <Phone className="w-4 h-4" />
              Telefone
            </button>
            <button
              type="button"
              className="btn btn-neutral flex-1"
            >
              <Mail className="w-4 h-4" />
              E-mail
            </button>
          </div>

          {/* -- Register Link ----------------------------- */}
          <p className="mt-8 text-center text-sm text-n-600">
            Ainda não tem conta?{' '}
            <button
              type="button"
              onClick={() => setCreatingAccount(true)}
              className="font-bold text-green-500 hover:underline"
            >
              Criar conta
            </button>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
