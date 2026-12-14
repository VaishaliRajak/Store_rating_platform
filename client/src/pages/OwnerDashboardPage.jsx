import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import DataTable from '../components/DataTable';
import StarRating from '../components/StarRating';
import Loader from '../components/Loader';
import { getOwnerDashboardRequest } from '../api/owner.api';
import { extractApiErrorMessage } from '../utils/validation';

const formatDateTime = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const OwnerDashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState({
    page: 1,
    limit: 10,
    sortBy: 'updatedAt',
    order: 'desc',
  });

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getOwnerDashboardRequest(query);
      setDashboard(data);
      setPagination(data.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load owner dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const columns = [
    {
      key: 'name',
      label: 'Customer Name',
      sortable: true,
      render: (row) => <span className="font-medium text-[#18181B]">{row.name}</span>,
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
    },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => <StarRating value={row.rating} readOnly size="sm" showNumeric />,
    },
    {
      key: 'updatedAt',
      label: 'Date',
      sortable: true,
      render: (row) => (
        <span className="tabular-nums text-[#52525B]">{formatDateTime(row.ratedAt)}</span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F3]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="text-left">
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
            Store owner dashboard
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Monitor your store&apos;s average rating and review customer submissions.
          </p>
        </div>

        {loading && !dashboard ? (
          <div className="rounded-lg border border-[#E5E4DF] bg-white p-8">
            <Loader label="Loading your store dashboard..." />
          </div>
        ) : error && !dashboard ? (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-8 text-center">
            <p className="text-sm font-semibold text-[#18181B]">Unable to load dashboard</p>
            <p className="mt-1 text-sm text-[#B91C1C]">{error}</p>
            <button
              type="button"
              onClick={fetchDashboard}
              className="mt-4 rounded-md bg-[#18181B] px-4 py-2 text-xs font-medium text-white hover:bg-[#27272A]"
            >
              Try again
            </button>
          </div>
        ) : !dashboard?.store ? (
          <div className="rounded-lg border border-[#E5E4DF] bg-white p-10 text-center">
            <h2 className="text-base font-semibold text-[#18181B]">No store assigned yet</h2>
            <p className="mt-1 text-sm text-[#71717A]">
              Contact a System Administrator to assign your account to a registered store.
            </p>
          </div>
        ) : (
          <>
            <section className="rounded-lg border border-[#E5E4DF] bg-white px-5 py-4 text-left">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold tracking-tight text-[#18181B]">
                  {dashboard.store.name}
                </h2>
                <span className="text-xs text-[#71717A]">{dashboard.store.email}</span>
              </div>
              <p className="mt-1 text-sm text-[#52525B]">{dashboard.store.address}</p>
            </section>

            <div className="grid grid-cols-1 divide-y divide-[#E5E4DF] rounded-lg border border-[#E5E4DF] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="px-5 py-4 text-left">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                  Average Store Rating
                </p>
                <div className="mt-1.5 flex items-baseline gap-3">
                  <span className="text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-[#18181B]">
                    {dashboard.averageRating !== null
                      ? Number(dashboard.averageRating).toFixed(2).replace(/\.00$/, '')
                      : '—'}
                  </span>
                  <StarRating value={dashboard.averageRating || 0} readOnly size="sm" />
                </div>
              </div>

              <div className="px-5 py-4 text-left">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                  Total Ratings Received
                </p>
                <p className="mt-1.5 text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-[#18181B]">
                  {dashboard.totalRatings}
                </p>
              </div>
            </div>

            <section className="space-y-3 text-left">
              <h2 className="text-base font-semibold tracking-tight text-[#18181B]">
                Customer ratings
              </h2>
              <DataTable
                columns={columns}
                data={dashboard.raters}
                rowKey="ratingId"
                loading={loading}
                error={error}
                onRetry={fetchDashboard}
                emptyTitle="No ratings submitted yet"
                emptyDescription="Once customers rate your store, their ratings will appear here."
                sortBy={query.sortBy}
                order={query.order}
                onSort={(sortBy, order) =>
                  setQuery((prev) => ({ ...prev, sortBy, order, page: 1 }))
                }
                pagination={pagination}
                onPageChange={(page) => setQuery((prev) => ({ ...prev, page }))}
              />
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default OwnerDashboardPage;
