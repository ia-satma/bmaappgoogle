import React, { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from '@/lib/utils'; // Import cn

interface TableProps extends HTMLAttributes<HTMLTableElement> {
  className?: string;
}

const Table: React.FC<TableProps> = ({ className, ...props }) => (
  <div className="relative w-full overflow-auto">
    <table
      className={cn('w-full caption-bottom text-sm', className)}
      {...props}
    />
  </div>
);

interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
  className?: string;
}

const TableHeader: React.FC<TableHeaderProps> = ({ className, ...props }) => (
  <thead className={cn('[&_tr]:border-b', className)} {...props} />
);

interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
  className?: string;
}

const TableBody: React.FC<TableBodyProps> = ({ className, ...props }) => (
  <tbody className={cn('[&_tr:last-child]:border-0', className)} {...props} />
);

interface TableFooterProps extends HTMLAttributes<HTMLTableSectionElement> {
  className?: string;
}

const TableFooter: React.FC<TableFooterProps> = ({ className, ...props }) => (
  <tfoot className={cn('border-t bg-gray-100/50 font-medium dark:bg-gray-800/50 [&>tr]:last:border-b-0', className)} {...props} />
);

interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  className?: string;
}

const TableRow: React.FC<TableRowProps> = ({ className, ...props }) => (
  <tr
    className={cn('border-b transition-colors hover:bg-gray-100/50 data-[state=selected]:bg-gray-100 dark:hover:bg-gray-800/50 dark:data-[state=selected]:bg-gray-800', className)}
    {...props}
  />
);

interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  className?: string;
}

const TableHead: React.FC<TableHeadProps> = ({ className, ...props }) => (
  <th
    className={cn('h-10 px-2 text-left align-middle font-medium text-gray-500 dark:text-gray-400 [&:has([role=checkbox])]:pr-0 [&_span]:line-clamp-1', className)}
    {...props}
  />
);

interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  className?: string;
}

const TableCell: React.FC<TableCellProps> = ({ className, ...props }) => (
  <td
    className={cn('p-2 align-middle [&:has([role=checkbox])]:pr-0', className)}
    {...props}
  />
);

interface TableCaptionProps extends HTMLAttributes<HTMLTableCaptionElement> {
  className?: string;
}

const TableCaption: React.FC<TableCaptionProps> = ({ className, ...props }) => (
  <caption className={cn('mt-4 text-sm text-gray-500 dark:text-gray-400', className)} {...props} />
);

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};