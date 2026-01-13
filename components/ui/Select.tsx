import React, { SelectHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils'; // Import cn

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: ReactNode;
  onValueChange?: (value: string) => void;
}

const Select: React.FC<SelectProps> = ({ children, className, onValueChange, ...props }) => {
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    if (onValueChange) {
      onValueChange(event.target.value);
    }
  };

  return (
    <select
      className={cn(
        'flex h-9 w-full rounded-md border border-border-light dark:border-border-dark bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-700',
        className
      )}
      onChange={handleChange}
      {...props}
    >
      {children}
    </select>
  );
};

export default Select;