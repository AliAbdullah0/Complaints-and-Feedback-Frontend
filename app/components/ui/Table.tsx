import { ReactNode } from 'react';

interface TableProps<T extends Record<string, ReactNode>> {
  columns: { key: string; header: string; align?: 'left' | 'right' }[];
  data: T[];
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  loading?: boolean;
}

export function Table<T extends Record<string, ReactNode>>({
  columns,
  data,
  onRowClick,
  emptyMessage = 'No data available',
  loading,
}: TableProps<T>) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 text-[#9497A0] text-sm">
        Loading...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-[#9497A0] text-sm">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="sticky top-0 bg-[#16171A]">
          <tr className="border-b border-[#282A2F]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-xs font-medium text-[#9497A0] uppercase tracking-wide ${col.align === 'right' ? 'text-right' : 'text-left'}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr
              key={index}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-[#282A2F] hover:bg-[#1D1F23] transition-colors cursor-pointer ${onRowClick ? 'cursor-pointer' : ''}`}
              style={{ height: '40px' }}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 text-sm ${col.align === 'right' ? 'text-right tabular-nums' : 'text-left'}`}
                >
                  {row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
