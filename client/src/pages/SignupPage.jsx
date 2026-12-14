import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import FormField from '../components/FormField';
import Loader from '../components/Loader';
import { getDefaultRouteForRole, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { applyServerFieldErrors, signupSchema } from '../utils/validation';

const SignupPage = () => {
  const { signup, isAuthenticated, user, initializing } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      address: '',
      password: '',
    },
  });

  const nameLength = (watch('name') || '').trim().length;
  const addressLength = (watch('address') || '').trim().length;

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
      const createdUser = await signup(values);
      toast.success('Account created.');
      navigate(getDefaultRouteForRole(createdUser.role), { replace: true });
    } catch (error) {
      const message = applyServerFieldErrors(error, setError);
      toast.error(message, 'Sign up failed');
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
            Create a customer account to search registered stores, read community ratings, and
            share your own 1–5 star score.
          </p>
        </div>

        <div className="space-y-2.5 border-t border-zinc-800 pt-6 text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            <span className="font-mono text-zinc-500">01</span>
            <span>Search stores by name or neighborhood address</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-zinc-500">02</span>
            <span>Submit or update your rating anytime</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-zinc-500">03</span>
            <span>Clean, transparent scoring with zero noise</span>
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
            <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
              Create account
            </h1>
            <p className="text-sm text-[#71717A]">
              Register as a customer to rate local stores.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              id="signup-name"
              label="Full name"
              type="text"
              autoComplete="name"
              placeholder="20 to 60 characters"
              required
              helperText={`20–60 characters (${nameLength} / 60)`}
              error={errors.name?.message}
              {...register('name')}
            />

            <FormField
              id="signup-email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              error={errors.email?.message}
              {...register('email')}
            />

            <FormField
              id="signup-address"
              label="Address"
              as="textarea"
              rows={2}
              autoComplete="street-address"
              placeholder="Street, city, state"
              required
              helperText={`Max 400 characters (${addressLength} / 400)`}
              error={errors.address?.message}
              {...register('address')}
            />

            <FormField
              id="signup-password"
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="8–16 characters"
              required
              helperText="8–16 characters, 1 uppercase letter, 1 special character"
              error={errors.password?.message}
              {...register('password')}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-md bg-[#18181B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:ring-offset-2 focus:ring-offset-[#F7F6F3]"
            >
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="border-t border-[#E5E4DF] pt-4 text-left text-sm text-[#52525B]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-[#166534] hover:text-[#14532D] hover:underline focus:outline-none focus:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default SignupPage;
