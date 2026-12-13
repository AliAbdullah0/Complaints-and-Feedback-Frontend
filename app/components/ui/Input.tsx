import { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  const baseStyles = 'w-full bg-[#16171A] border border-[#282A2F] rounded-[6px] px-3 py-2 text-sm text-[#E6E7E9] placeholder-[#9497A0] focus-visible:outline-none focus:border-[#7C9CCB] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed';
  
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-sm text-[#E6E7E9]">
          {label}
        </label>
      )}
      <input
        className={`${baseStyles} ${error ? 'border-[#D9776F]' : ''} ${className}`}
        {...props}
      />
      {error && (
        <span className="text-xs text-[#D9776F]">{error}</span>
      )}
    </div>
  );
}
