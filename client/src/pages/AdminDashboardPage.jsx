import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import Navbar from '../components/Navbar';
import DataTable from '../components/DataTable';
import FilterBar from '../components/FilterBar';
import StarRating from '../components/StarRating';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import Loader from '../components/Loader';
import {
  createAdminStoreRequest,
  createAdminUserRequest,
  getAdminDashboardRequest,
  getAdminStoresRequest,
  getAdminUsersRequest,
} from '../api/admin.api';
import { useToast } from '../context/ToastContext';
import {
  applyServerFieldErrors,
  createStoreSchema,
  createUserSchema,
  extractApiErrorMessage,
} from '../utils/validation';

const ROLE_BADGES = {
  ADMIN: 'border-zinc-900 bg-zinc-900 text-white',
  USER: 'border-[#E5E4DF] bg-[#F7F6F3] text-[#52525B]',
  STORE_OWNER: 'border-amber-200 bg-amber-50 text-amber-900',
};

const STORE_FILTER_FIELDS = [
  { name: 'name', label: 'Store Name', type: 'text', placeholder: 'Search name...' },
  { name: 'email', label: 'Store Email', type: 'text', placeholder: 'Search email...' },
  { name: 'address', label: 'Address', type: 'text', placeholder: 'Search address...' },
];

const USER_FILTER_FIELDS = [
  { name: 'name', label: 'Name', type: 'text', placeholder: 'Search name...' },
  { name: 'email', label: 'Email', type: 'text', placeholder: 'Search email...' },
  { name: 'address', label: 'Address', type: 'text', placeholder: 'Search address...' },
  {
    name: 'role',
    label: 'Role',
    type: 'select',
    placeholder: 'All roles',
    options: [
      { value: 'ADMIN', label: 'ADMIN' },
      { value: 'USER', label: 'USER' },
      { value: 'STORE_OWNER', label: 'STORE_OWNER' },
    ],
  },
];

const AdminDashboardPage = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('stores');

  const [metrics, setMetrics] = useState(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [metricsError, setMetricsError] = useState(null);

  const [stores, setStores] = useState([]);
  const [storesPagination, setStoresPagination] = useState(null);
  const [storesLoading, setStoresLoading] = useState(true);
  const [storesError, setStoresError] = useState(null);
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
  const [debouncedStoreFilters, setDebouncedStoreFilters] = useState({
    name: '',
    email: '',
    address: '',
  });
  const [storeQuery, setStoreQuery] = useState({
    page: 1,
    limit: 10,
    sortBy: 'name',
    order: 'asc',
  });

  const [users, setUsers] = useState([]);
  const [usersPagination, setUsersPagination] = useState(null);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(null);
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [debouncedUserFilters, setDebouncedUserFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: '',
  });
  const [userQuery, setUserQuery] = useState({
    page: 1,
    limit: 10,
    sortBy: 'name',
    order: 'asc',
  });

  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);
  const [unassignedOwners, setUnassignedOwners] = useState([]);
  const [ownersLoading, setOwnersLoading] = useState(false);

  const userForm = useForm({
    resolver: zodResolver(createUserSchema),
    defaultValues: { name: '', email: '', address: '', password: '', role: 'USER' },
  });

  const storeForm = useForm({
    resolver: zodResolver(createStoreSchema),
    defaultValues: { name: '', email: '', address: '', ownerId: '' },
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedStoreFilters(storeFilters);
      setStoreQuery((prev) => ({ ...prev, page: 1 }));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [storeFilters]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedUserFilters(userFilters);
      setUserQuery((prev) => ({ ...prev, page: 1 }));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [userFilters]);

  const fetchMetrics = useCallback(async () => {
    setMetricsLoading(true);
    setMetricsError(null);
    try {
      const data = await getAdminDashboardRequest();
      setMetrics(data);
    } catch (error) {
      setMetricsError(extractApiErrorMessage(error, 'Failed to load dashboard metrics.'));
    } finally {
      setMetricsLoading(false);
    }
  }, []);

  const fetchStores = useCallback(async () => {
    setStoresLoading(true);
    setStoresError(null);
    try {
      const data = await getAdminStoresRequest({
        ...storeQuery,
        ...(debouncedStoreFilters.name ? { name: debouncedStoreFilters.name } : {}),
        ...(debouncedStoreFilters.email ? { email: debouncedStoreFilters.email } : {}),
        ...(debouncedStoreFilters.address ? { address: debouncedStoreFilters.address } : {}),
      });
      setStores(data.stores);
      setStoresPagination(data.pagination);
    } catch (error) {
      setStoresError(extractApiErrorMessage(error, 'Failed to load stores.'));
    } finally {
      setStoresLoading(false);
    }
  }, [storeQuery, debouncedStoreFilters]);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError(null);
    try {
      const data = await getAdminUsersRequest({
        ...userQuery,
        ...(debouncedUserFilters.name ? { name: debouncedUserFilters.name } : {}),
        ...(debouncedUserFilters.email ? { email: debouncedUserFilters.email } : {}),
        ...(debouncedUserFilters.address ? { address: debouncedUserFilters.address } : {}),
        ...(debouncedUserFilters.role ? { role: debouncedUserFilters.role } : {}),
      });
      setUsers(data.users);
      setUsersPagination(data.pagination);
    } catch (error) {
      setUsersError(extractApiErrorMessage(error, 'Failed to load users.'));
    } finally {
      setUsersLoading(false);
    }
  }, [userQuery, debouncedUserFilters]);

  const fetchUnassignedOwners = useCallback(async () => {
    setOwnersLoading(true);
    try {
      const data = await getAdminUsersRequest({
        role: 'STORE_OWNER',
        unassigned: 'true',
        limit: 100,
        sortBy: 'name',
        order: 'asc',
      });
      setUnassignedOwners(data.users || []);
    } catch {
      setUnassignedOwners([]);
    } finally {
      setOwnersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (isAddStoreOpen) {
      fetchUnassignedOwners();
    } else {
      storeForm.reset();
    }
  }, [isAddStoreOpen, fetchUnassignedOwners, storeForm]);

  useEffect(() => {
    if (!isAddUserOpen) {
      userForm.reset();
    }
  }, [isAddUserOpen, userForm]);

  const handleCreateUser = async (values) => {
    try {
      await createAdminUserRequest(values);
      toast.success('User created successfully.');
      setIsAddUserOpen(false);
      userForm.reset();
      fetchMetrics();
      fetchUsers();
    } catch (error) {
      const msg = applyServerFieldErrors(error, userForm.setError);
      toast.error(msg);
    }
  };

  const handleCreateStore = async (values) => {
    try {
      await createAdminStoreRequest(values);
      toast.success('Store created successfully.');
      setIsAddStoreOpen(false);
      storeForm.reset();
      fetchMetrics();
      fetchStores();
    } catch (error) {
      const msg = applyServerFieldErrors(error, storeForm.setError);
      toast.error(msg);
    }
  };

  const storeColumns = [
    {
      key: 'name',
      label: 'Store Name',
      sortable: true,
      render: (row) => <span className="font-medium text-[#18181B]">{row.name}</span>,
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
    },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      cellClassName: 'max-w-xs truncate',
    },
    {
      key: 'averageRating',
      label: 'Average Rating',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating value={row.averageRating || 0} readOnly size="sm" showNumeric />
          <span className="text-xs tabular-nums text-[#71717A]">({row.ratingCount})</span>
        </div>
      ),
    },
  ];

  const userColumns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (row) => (
        <Link
          to={`/admin/users/${row.id}`}
          className="font-medium text-[#18181B] hover:text-[#166534] hover:underline"
        >
          {row.name}
        </Link>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
    },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      cellClassName: 'max-w-xs truncate',
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => (
        <span
          className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${
            ROLE_BADGES[row.role] || 'border-[#E5E4DF] bg-zinc-50 text-[#52525B]'
          }`}
        >
          {row.role}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      sortable: false,
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <Link
          to={`/admin/users/${row.id}`}
          className="text-xs font-medium text-[#166534] hover:text-[#14532D] hover:underline"
        >
          View details
        </Link>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F3]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="text-left">
            <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
              Platform overview
            </h1>
            <p className="mt-1 text-sm text-[#71717A]">
              Manage registered stores, user accounts, and platform ratings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAddUserOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E4DF] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] transition hover:bg-zinc-50 focus:outline-none focus:ring-1 focus:ring-zinc-900"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add user
            </button>
            <button
              type="button"
              onClick={() => setIsAddStoreOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#18181B] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#27272A] focus:outline-none focus:ring-1 focus:ring-zinc-900"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add store
            </button>
          </div>
        </div>

        {/* Horizontal Bordered KPI Strip */}
        {metricsLoading ? (
          <div className="rounded-lg border border-[#E5E4DF] bg-white p-4">
            <Loader label="Loading dashboard metrics..." />
          </div>
        ) : metricsError ? (
          <div className="flex items-center justify-between rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
            <span>{metricsError}</span>
            <button
              type="button"
              onClick={fetchMetrics}
              className="rounded-md bg-[#18181B] px-3 py-1 text-xs font-medium text-white hover:bg-[#27272A]"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 divide-y divide-[#E5E4DF] rounded-lg border border-[#E5E4DF] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-5 py-4 text-left">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                Total Users
              </p>
              <p className="mt-1 text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-[#18181B]">
                {metrics?.totalUsers ?? 0}
              </p>
            </div>

            <div className="px-5 py-4 text-left">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                Total Stores
              </p>
              <p className="mt-1 text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-[#18181B]">
                {metrics?.totalStores ?? 0}
              </p>
            </div>

            <div className="px-5 py-4 text-left">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                Submitted Ratings
              </p>
              <p className="mt-1 text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-[#18181B]">
                {metrics?.totalRatings ?? 0}
              </p>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="border-b border-[#E5E4DF]">
          <nav className="-mb-px flex gap-6" aria-label="Directory tabs">
            <button
              type="button"
              onClick={() => setActiveTab('stores')}
              className={`border-b-2 pb-2.5 text-sm font-medium transition focus:outline-none ${
                activeTab === 'stores'
                  ? 'border-[#166534] text-[#18181B]'
                  : 'border-transparent text-[#71717A] hover:border-zinc-300 hover:text-[#18181B]'
              }`}
            >
              Stores directory
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`border-b-2 pb-2.5 text-sm font-medium transition focus:outline-none ${
                activeTab === 'users'
                  ? 'border-[#166534] text-[#18181B]'
                  : 'border-transparent text-[#71717A] hover:border-zinc-300 hover:text-[#18181B]'
              }`}
            >
              Users directory
            </button>
          </nav>
        </div>

        {activeTab === 'stores' ? (
          <section className="space-y-3" aria-label="Stores directory">
            <FilterBar
              fields={STORE_FILTER_FIELDS}
              values={storeFilters}
              onChange={(name, value) =>
                setStoreFilters((prev) => ({ ...prev, [name]: value }))
              }
              onReset={() => setStoreFilters({ name: '', email: '', address: '' })}
            />

            <DataTable
              columns={storeColumns}
              data={stores}
              loading={storesLoading}
              error={storesError}
              onRetry={fetchStores}
              emptyTitle="No stores match your filters"
              emptyDescription="Try resetting the search filters or adding a new store."
              sortBy={storeQuery.sortBy}
              order={storeQuery.order}
              onSort={(sortBy, order) =>
                setStoreQuery((prev) => ({ ...prev, sortBy, order, page: 1 }))
              }
              pagination={storesPagination}
              onPageChange={(page) => setStoreQuery((prev) => ({ ...prev, page }))}
            />
          </section>
        ) : (
          <section className="space-y-3" aria-label="Users directory">
            <FilterBar
              fields={USER_FILTER_FIELDS}
              values={userFilters}
              onChange={(name, value) =>
                setUserFilters((prev) => ({ ...prev, [name]: value }))
              }
              onReset={() => setUserFilters({ name: '', email: '', address: '', role: '' })}
            />

            <DataTable
              columns={userColumns}
              data={users}
              loading={usersLoading}
              error={usersError}
              onRetry={fetchUsers}
              emptyTitle="No users match your filters"
              emptyDescription="Try resetting the filters or adding a new user."
              sortBy={userQuery.sortBy}
              order={userQuery.order}
              onSort={(sortBy, order) =>
                setUserQuery((prev) => ({ ...prev, sortBy, order, page: 1 }))
              }
              pagination={usersPagination}
              onPageChange={(page) => setUserQuery((prev) => ({ ...prev, page }))}
            />
          </section>
        )}
      </main>

      {/* Add User Modal */}
      <Modal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        title="Add user"
        subtitle="Create a System Admin, Store Owner, or Normal User account."
      >
        <form onSubmit={userForm.handleSubmit(handleCreateUser)} className="space-y-4" noValidate>
          <FormField
            id="add-user-name"
            label="Full name"
            placeholder="20 to 60 characters"
            required
            error={userForm.formState.errors.name?.message}
            {...userForm.register('name')}
          />

          <FormField
            id="add-user-email"
            label="Email"
            type="email"
            placeholder="user@example.com"
            required
            error={userForm.formState.errors.email?.message}
            {...userForm.register('email')}
          />

          <FormField
            id="add-user-address"
            label="Address"
            as="textarea"
            rows={2}
            placeholder="Max 400 characters"
            required
            error={userForm.formState.errors.address?.message}
            {...userForm.register('address')}
          />

          <FormField
            id="add-user-password"
            label="Password"
            type="password"
            placeholder="8–16 chars, 1 uppercase, 1 special"
            required
            error={userForm.formState.errors.password?.message}
            {...userForm.register('password')}
          />

          <FormField
            id="add-user-role"
            label="Role"
            as="select"
            required
            error={userForm.formState.errors.role?.message}
            {...userForm.register('role')}
          >
            <option value="USER">USER</option>
            <option value="STORE_OWNER">STORE_OWNER</option>
            <option value="ADMIN">ADMIN</option>
          </FormField>

          <div className="flex justify-end gap-2 border-t border-[#E5E4DF] pt-4">
            <button
              type="button"
              onClick={() => setIsAddUserOpen(false)}
              className="rounded-md px-3.5 py-2 text-sm font-medium text-[#52525B] hover:bg-zinc-100 hover:text-[#18181B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={userForm.formState.isSubmitting}
              className="rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-white hover:bg-[#27272A] disabled:opacity-60"
            >
              {userForm.formState.isSubmitting ? 'Creating...' : 'Create user'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Store Modal */}
      <Modal
        isOpen={isAddStoreOpen}
        onClose={() => setIsAddStoreOpen(false)}
        title="Add store"
        subtitle="Register a store and optionally assign an unassigned store owner."
      >
        <form onSubmit={storeForm.handleSubmit(handleCreateStore)} className="space-y-4" noValidate>
          <FormField
            id="add-store-name"
            label="Store name"
            placeholder="20 to 60 characters"
            required
            error={storeForm.formState.errors.name?.message}
            {...storeForm.register('name')}
          />

          <FormField
            id="add-store-email"
            label="Store email"
            type="email"
            placeholder="contact@store.in"
            required
            error={storeForm.formState.errors.email?.message}
            {...storeForm.register('email')}
          />

          <FormField
            id="add-store-address"
            label="Store address"
            as="textarea"
            rows={2}
            placeholder="Max 400 characters"
            required
            error={storeForm.formState.errors.address?.message}
            {...storeForm.register('address')}
          />

          <FormField
            id="add-store-owner"
            label="Assign store owner (optional)"
            as="select"
            disabled={ownersLoading}
            helperText={
              ownersLoading
                ? 'Loading unassigned store owners...'
                : 'Only unassigned STORE_OWNER accounts are listed.'
            }
            error={storeForm.formState.errors.ownerId?.message}
            {...storeForm.register('ownerId')}
          >
            <option value="">Unassigned (assign later)</option>
            {unassignedOwners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </FormField>

          <div className="flex justify-end gap-2 border-t border-[#E5E4DF] pt-4">
            <button
              type="button"
              onClick={() => setIsAddStoreOpen(false)}
              className="rounded-md px-3.5 py-2 text-sm font-medium text-[#52525B] hover:bg-zinc-100 hover:text-[#18181B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={storeForm.formState.isSubmitting}
              className="rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-white hover:bg-[#27272A] disabled:opacity-60"
            >
              {storeForm.formState.isSubmitting ? 'Creating...' : 'Create store'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboardPage;
