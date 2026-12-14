import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';
import StarRating from '../components/StarRating';
import { getAdminUserDetailRequest } from '../api/admin.api';
import { extractApiErrorMessage } from '../utils/validation';

const ROLE_BADGES = {
  ADMIN: 'border-zinc-900 bg-zinc-900 text-white',
  USER: 'border-[#E5E4DF] bg-[#F7F6F3] text-[#52525B]',
  STORE_OWNER: 'border-amber-200 bg-amber-50 text-amber-900',
};

const AdminUserDetailPage = () => {
  const { id } = useParams();
  const [userDetail, setUserDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUserDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminUserDetailRequest(id);
      setUserDetail(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load user details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUserDetail();
  }, [fetchUserDetail]);

  return (
    <div className="min-h-screen bg-[#F7F6F3]">
      <Navbar />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534] hover:text-[#14532D] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to overview
          </Link>
        </div>

        {loading ? (
          <div className="rounded-lg border border-[#E5E4DF] bg-white p-8">
            <Loader label="Loading user details..." />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-8 text-center">
            <p className="text-sm font-semibold text-[#18181B]">Unable to load user</p>
            <p className="mt-1 text-sm text-[#B91C1C]">{error}</p>
            <button
              type="button"
              onClick={fetchUserDetail}
              className="mt-4 rounded-md bg-[#18181B] px-4 py-2 text-xs font-medium text-white hover:bg-[#27272A]"
            >
              Try again
            </button>
          </div>
        ) : !userDetail ? (
          <div className="rounded-lg border border-[#E5E4DF] bg-white p-8 text-center">
            <p className="text-sm font-semibold text-[#18181B]">User not found</p>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="rounded-lg border border-[#E5E4DF] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECEBE6] pb-4">
                <div className="text-left">
                  <h1 className="text-xl font-semibold tracking-tight text-[#18181B]">
                    {userDetail.name}
                  </h1>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-[#71717A]">
                    User ID #{userDetail.id}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${
                    ROLE_BADGES[userDetail.role] || 'border-[#E5E4DF] bg-zinc-50 text-[#52525B]'
                  }`}
                >
                  {userDetail.role}
                </span>
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-5 text-left sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                    Email
                  </dt>
                  <dd className="text-sm font-medium text-[#18181B]">{userDetail.email}</dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                    Address
                  </dt>
                  <dd className="text-sm text-[#52525B]">{userDetail.address}</dd>
                </div>
              </dl>
            </section>

            {userDetail.role === 'STORE_OWNER' ? (
              <section className="rounded-lg border border-[#E5E4DF] bg-white p-6 text-left">
                <h2 className="border-b border-[#ECEBE6] pb-3 text-base font-semibold tracking-tight text-[#18181B]">
                  Assigned store
                </h2>

                {userDetail.store ? (
                  <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-1">
                      <dt className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                        Store Name
                      </dt>
                      <dd className="text-sm font-medium text-[#18181B]">
                        {userDetail.store.name}
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                        Store Email
                      </dt>
                      <dd className="text-sm text-[#52525B]">{userDetail.store.email}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                        Store Address
                      </dt>
                      <dd className="text-sm text-[#52525B]">{userDetail.store.address}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                        Average Rating
                      </dt>
                      <dd className="flex items-center gap-2">
                        <StarRating
                          value={userDetail.store.averageRating || 0}
                          readOnly
                          showNumeric
                        />
                        <span className="text-xs tabular-nums text-[#71717A]">
                          ({userDetail.store.ratingCount} ratings)
                        </span>
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="mt-4 text-sm text-[#71717A]">
                    This store owner has not been assigned to any store yet.
                  </p>
                )}
              </section>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminUserDetailPage;
