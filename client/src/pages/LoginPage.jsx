import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import FormField from '../components/FormField';
import Loader from '../components/Loader';
import { getDefaultRouteForRole, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { applyServerFieldErrors, loginSchema } from '../utils/validation';

const LoginPage = () => {
  const { login, isAuthenticated, user, initializing } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (!initializing && isAuthenticated && user) {
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    }
  }, [initializing, isAuthenticated, user, navigate]);

  if (initializing) {
    return <Loader fullScreen label="Loading session..." />;
  }

  const onSubmit = async (values) => {
    try {
      const loggedInUser = await login(values);
      toast.success(`Signed in as ${loggedInUser.name}`);
      navigate(getDefaultRouteForRole(loggedInUser.role), { replace: true });
    } catch (error) {
      const message = applyServerFieldErrors(error, setError);
      toast.error(message, 'Sign in failed');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F7F6F3]">
      {/* Left Brand Panel */}
      <aside className="brand-grid-bg hidden w-[42%] shrink-0 flex-col justify-between border-r border-zinc-800 p-10 text-white lg:flex">
        <div>
          <span className="inline-flex items-center gap-1.5 text-lg font-semibold tracking-tight text-white">
            <span>StoreRate</span>
            <Star className="h-4 w-4 fill-[#D97706] text-[#D97706]" aria-hidden="true" />
          </span>
        </div>

        <div className="max-w-sm space-y-3">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            Honest ratings for local stores.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400">
            A single workspace for customers to rate neighborhood businesses, store owners to
            monitor feedback, and administrators to manage the directory.
          </p>
        </div>

        <div className="space-y-2.5 border-t border-zinc-800 pt-6 text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            <span className="font-mono text-zinc-500">01</span>
            <span>One verified 1–5 star rating per customer and store</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-zinc-500">02</span>
            <span>Real-time store averages computed directly in SQL</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-zinc-500">03</span>
            <span>Role-scoped access for customers, owners, and admins</span>
          </div>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm space-y-6">
          <div className="lg:hidden">
            <span className="inline-flex items-center gap-1.5 text-base font-semibold tracking-tight text-[#18181B]">
              <span>StoreRate</span>
              <Star className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]" aria-hidden="true" />
            </span>
          </div>

          <div className="space-y-1 text-left">
            <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Sign in</h1>
            <p className="text-sm text-[#71717A]">Enter your email and password to continue.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              id="login-email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              error={errors.email?.message}
              {...register('email')}
            />

            <FormField
              id="login-password"
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              error={errors.password?.message}
              {...register('password')}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-md bg-[#18181B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:ring-offset-2 focus:ring-offset-[#F7F6F3]"
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="border-t border-[#E5E4DF] pt-4 text-left text-sm text-[#52525B]">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="font-medium text-[#166534] hover:text-[#14532D] hover:underline focus:outline-none focus:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
