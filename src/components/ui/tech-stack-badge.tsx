import { cn } from '@/lib/utils/cn';

interface TechBadgeProps {
  name: string;
  icon?: string;
  color?: string;
  className?: string;
}

export function TechBadge({ name, icon, color, className }: TechBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
        'bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300',
        className
      )}
      style={color ? { borderColor: `${color}40`, color, backgroundColor: `${color}10` } : undefined}
    >
      {icon && <span>{icon}</span>}
      {name}
    </span>
  );
}

interface TechStackProps {
  items: { name: string; icon?: string; color?: string }[];
  label?: string;
  className?: string;
}

export function TechStack({ items, label, className }: TechStackProps) {
  return (
    <div className={cn('', className)}>
      {label && (
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
          {label}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <TechBadge key={item.name} {...item} />
        ))}
      </div>
    </div>
  );
}