import { Search } from 'lucide-react';

const FilterBar = ({ fields, values, onChange, onReset }) => {
  const hasActiveFilter = fields.some((field) => Boolean(values[field.name]));

  return (
    <div className="rounded-lg border border-[#E5E4DF] bg-white p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {fields.map((field) => (
            <div key={field.name} className="space-y-1">
              <label
                htmlFor={`filter-${field.name}`}
                className="block text-[11px] font-medium uppercase tracking-wider text-[#71717A]"
              >
                {field.label}
              </label>
              {field.type === 'select' ? (
                <select
                  id={`filter-${field.name}`}
                  value={values[field.name] || ''}
                  onChange={(e) => onChange(field.name, e.target.value)}
                  className="block h-9 w-full rounded-md border border-[#D4D3CE] bg-white px-2.5 text-sm text-[#18181B] focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                >
                  <option value="">{field.placeholder || 'All'}</option>
                  {(field.options || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
                    aria-hidden="true"
                  />
                  <input
                    id={`filter-${field.name}`}
                    type="text"
                    value={values[field.name] || ''}
                    onChange={(e) => onChange(field.name, e.target.value)}
                    placeholder={field.placeholder || `Filter by ${field.label.toLowerCase()}...`}
                    className="block h-9 w-full rounded-md border border-[#D4D3CE] bg-white pl-8 pr-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {hasActiveFilter ? (
          <div className="flex shrink-0 items-center sm:pb-1.5">
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-medium text-[#166534] hover:text-[#14532D] hover:underline focus:outline-none focus:underline"
            >
              Reset
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default FilterBar;
