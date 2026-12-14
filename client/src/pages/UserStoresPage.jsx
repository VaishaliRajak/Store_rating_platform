import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import FilterBar from '../components/FilterBar';
import DataTable from '../components/DataTable';
import StarRating from '../components/StarRating';
import Modal from '../components/Modal';
import {
  getUserStoresRequest,
  submitStoreRatingRequest,
  updateStoreRatingRequest,
} from '../api/store.api';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage } from '../utils/validation';

const STORE_FILTERS = [
  { name: 'name', label: 'Store Name', type: 'text', placeholder: 'Search name...' },
  { name: 'address', label: 'Address', type: 'text', placeholder: 'Search address...' },
];

const UserStoresPage = () => {
  const toast = useToast();

  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({ name: '', address: '' });
  const [debouncedFilters, setDebouncedFilters] = useState({ name: '', address: '' });
  const [query, setQuery] = useState({
    page: 1,
    limit: 10,
    sortBy: 'name',
    order: 'asc',
  });

  const [selectedStore, setSelectedStore] = useState(null);
  const [draftRating, setDraftRating] = useState(0);
  const [ratingError, setRatingError] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedFilters(filters);
      setQuery((prev) => ({ ...prev, page: 1 }));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [filters]);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getUserStoresRequest({
        ...query,
        ...(debouncedFilters.name ? { name: debouncedFilters.name } : {}),
        ...(debouncedFilters.address ? { address: debouncedFilters.address } : {}),
      });
      setStores(data.stores);
      setPagination(data.pagination);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load stores.'));
    } finally {
      setLoading(false);
    }
  }, [query, debouncedFilters]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const openRatingModal = (store) => {
    setSelectedStore(store);
    setDraftRating(store.userRating || 0);
    setRatingError('');
  };

  const closeRatingModal = () => {
    setSelectedStore(null);
    setDraftRating(0);
    setRatingError('');
  };

  const handleSaveRating = async (event) => {
    event.preventDefault();
    if (!selectedStore) return;

    if (!Number.isInteger(draftRating) || draftRating < 1 || draftRating > 5) {
      setRatingError('Please select a rating between 1 and 5 stars.');
      return;
    }

    setSubmittingRating(true);
    setRatingError('');
    try {
      const isModify = selectedStore.userRating !== null;
      const result = isModify
        ? await updateStoreRatingRequest(selectedStore.id, draftRating)
        : await submitStoreRatingRequest(selectedStore.id, draftRating);

      const summary = result.storeSummary;
      setStores((prev) =>
        prev.map((item) =>
          item.id === selectedStore.id
            ? {
                ...item,
                averageRating: summary.averageRating,
                ratingCount: summary.ratingCount,
                userRating: summary.userRating,
              }
            : item,
        ),
      );

      toast.success(
        isModify ? 'Your rating has been updated.' : 'Your rating was submitted.',
      );
      closeRatingModal();
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Unable to save your rating.');
      setRatingError(msg);
      toast.error(msg);
    } finally {
      setSubmittingRating(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Store Name',
      sortable: true,
      render: (row) => <span className="font-medium text-[#18181B]">{row.name}</span>,
    },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      cellClassName: 'max-w-sm',
    },
    {
      key: 'averageRating',
      label: 'Overall Rating',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating value={row.averageRating || 0} readOnly size="sm" showNumeric />
          <span className="text-xs tabular-nums text-[#71717A]">({row.ratingCount})</span>
        </div>
      ),
    },
    {
      key: 'userRating',
      label: 'Your Rating',
      sortable: true,
      render: (row) =>
        row.userRating !== null ? (
          <StarRating value={row.userRating} readOnly size="sm" showNumeric />
        ) : (
          <span className="text-xs text-[#71717A]">Not rated</span>
        ),
    },
    {
      key: 'action',
      label: '',
      sortable: false,
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => {
        const hasRated = row.userRating !== null;
        return (
          <button
            type="button"
            onClick={() => openRatingModal(row)}
            className={
              hasRated
                ? 'text-xs font-medium text-[#166534] hover:text-[#14532D] hover:underline focus:outline-none focus:underline'
                : 'rounded-md border border-[#E5E4DF] bg-white px-2.5 py-1 text-xs font-medium text-[#18181B] transition hover:bg-zinc-50 focus:outline-none focus:ring-1 focus:ring-zinc-900'
            }
          >
            {hasRated ? 'Modify rating' : 'Submit rating'}
          </button>
        );
      },
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F3]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="text-left">
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
            Registered stores
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Search stores by name or address and share a 1–5 star rating.
          </p>
        </div>

        <FilterBar
          fields={STORE_FILTERS}
          values={filters}
          onChange={(name, value) => setFilters((prev) => ({ ...prev, [name]: value }))}
          onReset={() => setFilters({ name: '', address: '' })}
        />

        <DataTable
          columns={columns}
          data={stores}
          loading={loading}
          error={error}
          onRetry={fetchStores}
          emptyTitle="No stores found"
          emptyDescription="No registered stores matched your search criteria."
          sortBy={query.sortBy}
          order={query.order}
          onSort={(sortBy, order) => setQuery((prev) => ({ ...prev, sortBy, order, page: 1 }))}
          pagination={pagination}
          onPageChange={(page) => setQuery((prev) => ({ ...prev, page }))}
        />
      </main>

      <Modal
        isOpen={Boolean(selectedStore)}
        onClose={closeRatingModal}
        title={selectedStore?.userRating !== null ? 'Modify your rating' : 'Submit your rating'}
        subtitle={selectedStore ? `${selectedStore.name} — ${selectedStore.address}` : ''}
      >
        <form onSubmit={handleSaveRating} className="space-y-5">
          <div className="space-y-2 text-left">
            <p className="text-sm font-medium text-[#18181B]">Select 1 to 5 stars:</p>
            <div className="rounded-md border border-[#E5E4DF] bg-[#FAFAF8] px-4 py-3">
              <StarRating
                value={draftRating}
                onChange={(val) => {
                  setDraftRating(val);
                  setRatingError('');
                }}
                size="lg"
                showNumeric
                label={`Rate ${selectedStore?.name || 'store'}`}
              />
            </div>
            {ratingError ? (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {ratingError}
              </p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2 border-t border-[#E5E4DF] pt-4">
            <button
              type="button"
              onClick={closeRatingModal}
              className="rounded-md px-3.5 py-2 text-sm font-medium text-[#52525B] hover:bg-zinc-100 hover:text-[#18181B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingRating}
              className="rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-white hover:bg-[#27272A] disabled:opacity-60"
            >
              {submittingRating ? 'Saving...' : 'Save rating'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UserStoresPage;
