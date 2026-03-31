import { cn } from '@/lib/utils/cn';

interface SectionHeaderProps {
  badge?: string;
  title: string;
  titleHighlight?: string;
  description?: string;
  align?: 'left' | 'center' | 'right';
  theme?: 'light' | 'dark';
  className?: string;
}

export function SectionHeader({
  badge,
  title,
  titleHighlight,
  description,
  align = 'center',
  theme = 'light',
  className,
}: SectionHeaderProps) {
  const alignStyles = {
    left: 'text-left items-start',
    center: 'text-center items-center',
    right: 'text-right items-end',
  };

  return (
    <div
      className={cn(
        'flex flex-col gap-4 mb-16',
        alignStyles[align],
        className
      )}
    >
      {badge && (
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border w-fit">
          <span
            className={cn(
              'w-2 h-2 rounded-full animate-pulse',
              theme === 'dark' ? 'bg-primary' : 'bg-primary'
            )}
          />
          <span
            className={
              theme === 'dark' ? 'text-gray-400' : 'text-primary'
            }
          >
            {badge}
          </span>
        </div>
      )}

      <h2
        className={cn(
          'text-4xl md:text-5xl font-bold tracking-tight',
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        )}
      >
        {title}{' '}
        {titleHighlight && (
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">
            {titleHighlight}
          </span>
        )}
      </h2>

      {description && (
        <p
          className={cn(
            'text-lg leading-relaxed max-w-2xl',
            align === 'center' && 'mx-auto',
            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}