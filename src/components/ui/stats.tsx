'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

interface Stat {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  color?: string;
}

interface StatsGridProps {
  stats: Stat[];
  theme?: 'light' | 'dark';
  columns?: 2 | 3 | 4;
  className?: string;
}

export function StatsGrid({
  stats,
  theme = 'light',
  columns = 4,
  className,
}: StatsGridProps) {
  const colStyles = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
  };

  return (
    <div className={cn(`grid gap-6`, colStyles[columns], className)}>
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: index * 0.08 }}
          className={cn(
            'p-6 rounded-2xl text-center',
            theme === 'dark'
              ? 'bg-white/5 border border-white/10'
              : 'bg-white border border-gray-100 shadow-sm'
          )}
        >
          {stat.icon && (
            <div className="flex justify-center mb-3">{stat.icon}</div>
          )}
          <div
            className={cn(
              'text-3xl md:text-4xl font-bold mb-1',
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            )}
            style={stat.color ? { color: stat.color } : undefined}
          >
            {stat.value}
          </div>
          <div
            className={cn(
              'text-sm font-medium mb-1',
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            )}
          >
            {stat.label}
          </div>
          {stat.description && (
            <div
              className={cn(
                'text-xs',
                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
              )}
            >
              {stat.description}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}