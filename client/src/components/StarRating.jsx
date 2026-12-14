import { useRef, useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({
  value = 0,
  onChange,
  readOnly = false,
  size = 'md',
  label = 'Store rating',
  showNumeric = false,
}) => {
  const [hovered, setHovered] = useState(0);
  const radioRefs = useRef([]);

  const numericValue = value === null || value === undefined ? 0 : Number(value);
  const displayValue = !readOnly && hovered > 0 ? hovered : numericValue;
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';

  if (readOnly) {
    return (
      <div
        className="inline-flex items-center gap-1.5"
        aria-label={
          numericValue > 0 ? `${label}: ${numericValue.toFixed(1)} out of 5` : `${label}: No ratings yet`
        }
      >
        <div className="inline-flex items-center gap-0.5" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((star) => {
            const filled = displayValue >= star - 0.25;
            return (
              <Star
                key={star}
                className={`${iconSize} ${
                  filled ? 'fill-[#D97706] text-[#D97706]' : 'fill-transparent text-[#D4D4D8]'
                }`}
              />
            );
          })}
        </div>
        {showNumeric ? (
          <span className="text-sm font-medium tabular-nums text-[#18181B]">
            {numericValue > 0 ? numericValue.toFixed(2).replace(/\.00$/, '') : '—'}
          </span>
        ) : null}
      </div>
    );
  }

  const focusStar = (starValue) => {
    const el = radioRefs.current[starValue - 1];
    if (el) el.focus();
  };

  const handleKeyDown = (event, star) => {
    let nextStar = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      nextStar = Math.min(5, (numericValue || star) + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      nextStar = Math.max(1, (numericValue || star) - 1);
    } else if (event.key === 'Home') {
      nextStar = 1;
    } else if (event.key === 'End') {
      nextStar = 5;
    } else if (/^[1-5]$/.test(event.key)) {
      nextStar = Number(event.key);
    }

    if (nextStar !== null) {
      event.preventDefault();
      onChange?.(nextStar);
      focusStar(nextStar);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex items-center gap-1"
      onMouseLeave={() => setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star, index) => {
        const isChecked = numericValue === star;
        const isFilled = displayValue >= star;
        const isTabbable = numericValue ? isChecked : star === 1;

        return (
          <button
            key={star}
            ref={(el) => {
              radioRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isChecked}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            tabIndex={isTabbable ? 0 : -1}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => setHovered(star)}
            onKeyDown={(e) => handleKeyDown(e, star)}
            className="rounded p-1 transition hover:scale-105 focus:outline-none focus:ring-1 focus:ring-zinc-900"
          >
            <Star
              className={`${iconSize} transition-colors ${
                isFilled ? 'fill-[#D97706] text-[#D97706]' : 'fill-transparent text-[#D4D4D8]'
              }`}
              aria-hidden="true"
            />
          </button>
        );
      })}
      {showNumeric && numericValue > 0 ? (
        <span className="ml-2 text-sm font-medium tabular-nums text-[#18181B]">
          {numericValue} / 5
        </span>
      ) : null}
    </div>
  );
};

export default StarRating;
