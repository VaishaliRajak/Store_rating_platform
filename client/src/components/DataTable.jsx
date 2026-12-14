import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Loader from './Loader';

const DataTable = ({
  columns,
  data = [],
  loading = false,
  error = null,
  onRetry,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your filters or adding new items.',
  sortBy,
  order = 'asc',
  onSort,
  pagination,
  onPageChange,
  onRowClick,
  rowKey = 'id',
}) => {
  const handleHeaderClick = (col) => {
    if (!col.sortable || !onSort) return;
    const nextOrder = sortBy === col.key && order === 'asc' ? 'desc' : 'asc';
    onSort(col.key, nextOrder);
  };

  const renderSortIcon = (col) => {
    if (!col.sortable) return null;
    if (sortBy !== col.key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />;
    }
    return order === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#18181B]" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#18181B]" aria-hidden="true" />
    );
  };

  if (loading) {
    return (
      <div className="rounded-lg border border-[#E5E4DF] bg-white">
        <Loader label="Loading records..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-8 text-center">
        <AlertTriangle className="h-6 w-6 text-[#B91C1C]" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-[#18181B]">Unable to load data</p>
          <p className="mt-0.5 text-sm text-[#B91C1C]">{error}</p>
        </div>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#27272A] focus:outline-none focus:ring-1 focus:ring-zinc-900"
          >
            Try again
          </button>
        ) : null}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-[#E5E4DF] bg-white p-10 text-center">
        <p className="text-sm font-semibold text-[#18181B]">{emptyTitle}</p>
        <p className="mt-1 text-sm text-[#71717A]">{emptyDescription}</p>
      </div>
    );
  }

  const total = pagination?.total ?? data.length;
  const page = pagination?.page ?? 1;
  const limit = pagination?.limit ?? data.length;
  const totalPages = pagination?.totalPages ?? 1;
  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="overflow-hidden rounded-lg border border-[#E5E4DF] bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#ECEBE6] text-left text-sm">
          <thead className="bg-[#FAFAF8]">
            <tr>
              {columns.map((col) => {
                const isSorted = sortBy === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={
                      col.sortable
                        ? isSorted
                          ? order === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                        : undefined
                    }
                    className={`whitespace-nowrap px-4 py-2.5 text-[12px] font-medium uppercase tracking-wider text-[#71717A] ${
                      col.headerClassName || ''
                    }`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleHeaderClick(col)}
                        className="inline-flex items-center gap-1.5 rounded px-0.5 py-0.5 text-left hover:text-[#18181B] focus:outline-none focus:ring-1 focus:ring-zinc-900"
                      >
                        <span>{col.label}</span>
                        {renderSortIcon(col)}
                      </button>
                    ) : (
                      <span>{col.label}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECEBE6] bg-white">
            {data.map((row, idx) => (
              <tr
                key={row[rowKey] ?? idx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={
                  onRowClick
                    ? 'cursor-pointer transition-colors hover:bg-[#FAF9F6]'
                    : 'transition-colors hover:bg-[#FAF9F6]'
                }
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-middle text-[#52525B] ${col.cellClassName || ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination ? (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5E4DF] bg-[#FAFAF8] px-4 py-2.5 sm:flex-row">
          <p className="text-xs tabular-nums text-[#71717A]">
            Showing <span className="font-medium text-[#18181B]">{startItem}</span>–
            <span className="font-medium text-[#18181B]">{endItem}</span> of{' '}
            <span className="font-medium text-[#18181B]">{total}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!pagination.hasPrevPage}
              onClick={() => onPageChange?.(page - 1)}
              className="inline-flex items-center gap-1 rounded-md border border-[#E5E4DF] bg-white px-2.5 py-1 text-xs font-medium text-[#18181B] hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-45 focus:outline-none focus:ring-1 focus:ring-zinc-900"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Prev
            </button>
            <span className="px-1.5 text-xs font-medium tabular-nums text-[#52525B]">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() => onPageChange?.(page + 1)}
              className="inline-flex items-center gap-1 rounded-md border border-[#E5E4DF] bg-white px-2.5 py-1 text-xs font-medium text-[#18181B] hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-45 focus:outline-none focus:ring-1 focus:ring-zinc-900"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default DataTable;
