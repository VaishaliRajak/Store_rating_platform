import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { getDefaultRouteForRole, useAuth } from '../context/AuthContext';
import UpdatePasswordModal from './UpdatePasswordModal';

const ROLE_LABELS = {
  ADMIN: 'Admin',
  USER: 'Customer',
  STORE_OWNER: 'Store Owner',
};

const ROLE_BADGE_STYLES = {
  ADMIN: 'border-zinc-800 bg-zinc-900 text-white',
  USER: 'border-[#E5E4DF] bg-[#F7F6F3] text-[#52525B]',
  STORE_OWNER: 'border-amber-200 bg-amber-50 text-amber-900',
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  if (!user) return null;

  const homeRoute = getDefaultRouteForRole(user.role);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E5E4DF] bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              to={homeRoute}
              className="inline-flex items-center gap-1.5 text-base font-semibold tracking-tight text-[#18181B] focus:outline-none focus:ring-1 focus:ring-zinc-900 rounded"
            >
              <span>StoreRate</span>
              <Star className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]" aria-hidden="true" />
            </Link>

            <span className="hidden h-4 w-px bg-[#E5E4DF] sm:inline-block" aria-hidden="true" />

            <span
              className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${
                ROLE_BADGE_STYLES[user.role] || 'border-[#E5E4DF] bg-zinc-50 text-[#52525B]'
              }`}
            >
              {ROLE_LABELS[user.role] || user.role}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <span className="hidden mr-2 text-xs text-[#71717A] md:inline-block">
              {user.name}
            </span>

            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[#52525B] transition hover:bg-zinc-100 hover:text-[#18181B] focus:outline-none focus:ring-1 focus:ring-zinc-900"
            >
              Password
            </button>

            <button
              type="button"
              onClick={logout}
              className="rounded-md border border-[#E5E4DF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18181B] transition hover:bg-zinc-50 focus:outline-none focus:ring-1 focus:ring-zinc-900"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <UpdatePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </>
  );
};

export default Navbar;
