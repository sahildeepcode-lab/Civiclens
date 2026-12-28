import { cn } from '@/utils/cn';

export function Avatar({
  text,
  size = 'md',
  className,
}: {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg' };
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-navy-100 font-semibold text-navy-700 ring-2 ring-white',
        sizes[size],
        className
      )}
      aria-hidden
    >
      {text}
    </span>
  );
}
