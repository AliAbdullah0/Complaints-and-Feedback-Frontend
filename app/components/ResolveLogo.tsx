import React from 'react';

interface ResolveMarkProps {
  size?: number;
  className?: string;
}

export function ResolveMark({ size = 20, className }: ResolveMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <rect
        x="1.5"
        y="1.5"
        width="21"
        height="21"
        rx="5.5"
        fill="#FFFFFF"
        stroke="#000000"
        strokeWidth="1.25"
      />
      <path
        d="M7.2 16.5V7.5H11.8C13.3 7.5 14.3 8.45 14.3 9.9C14.3 11.35 13.3 12.3 11.8 12.3H7.2"
        stroke="#0A0A0B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 12.3L13.4 16.3L17.3 10.6"
        stroke="#0A0A0B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface ResolveLogoProps {
  size?: number;
  fontSize?: number;
  className?: string;
}

export function ResolveLogo({ size = 20, fontSize, className }: ResolveLogoProps) {
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        fontWeight: 600,
        letterSpacing: '-0.01em',
        color: '#FFFFFF',
        ...(fontSize ? { fontSize: `${fontSize}px` } : {}),
      }}
    >
      <ResolveMark size={size} />
      <span>Resolve</span>
    </span>
  );
}
