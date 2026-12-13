import { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  const baseStyles = 'w-full bg-[#16171A] border border-[#282A2F] rounded-[6px] px-3 py-2 text-sm text-[#E6E7E9] placeholder-[#9497A0] focus-visible:outline-none focus:border-[#7C9CCB] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed resize-none';
  
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-sm text-[#E6E7E9]">
          {label}
        </label>
      )}
      <textarea
        className={`${baseStyles} ${error ? 'border-[#D9776F]' : ''} ${className}`}
        {...props}
      />
      {error && (
        <span className="text-xs text-[#D9776F]">{error}</span>
      )}
    </div>
  );
}
