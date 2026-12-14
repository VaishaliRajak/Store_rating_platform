import { Loader2 } from 'lucide-react';

const Loader = ({ fullScreen = false, label = 'Loading...', size = 'md' }) => {
  const sizeClass =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';

  const content = (
    <div
      className="flex flex-col items-center justify-center gap-2 text-[#52525B]"
      role="status"
      aria-live="polite"
    >
      <Loader2 className={`${sizeClass} animate-spin text-[#18181B]`} aria-hidden="true" />
      {label ? <span className="text-sm font-medium">{label}</span> : null}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F6F3] p-6">
        {content}
      </div>
    );
  }

  return <div className="flex w-full items-center justify-center py-10">{content}</div>;
};

export default Loader;
