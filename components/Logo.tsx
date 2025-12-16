import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'full' | 'icon' | 'white';
}

export const Logo: React.FC<LogoProps> = ({ className = "h-10", variant = 'full' }) => {
  // Cores: Fundo Rosa (brand-200/500) e Texto Vermelho (accent-600)
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={variant === 'icon' ? "0 0 80 80" : "0 0 240 80"}
      className={className}
      aria-label="Tramppa Logo"
      fill="none"
    >
      {/* Ícone Circular (Fundo Rosa) */}
      <circle cx="40" cy="40" r="38" className="fill-brand-200" />
      <circle cx="40" cy="40" r="32" className="stroke-white" strokeWidth="2" fill="none" />
      
      {/* Pino de Localização */}
      <path 
        d="M40 22 C31.16 22 24 29.16 24 38 C24 49 40 64 40 64 C40 64 56 49 56 38 C56 29.16 48.84 22 40 22 Z M40 44 C36.69 44 34 41.31 34 38 C34 34.69 36.69 32 40 32 C43.31 32 46 34.69 46 38 C46 41.31 43.31 44 40 44 Z" 
        fill="#dc2626" 
        fillRule="evenodd"
      />

      {/* Texto (Vermelho) */}
      {variant !== 'icon' && (
        <text 
          x="90" 
          y="52" 
          fontFamily="'Inter', sans-serif" 
          fontWeight="800" 
          fontSize="38" 
          className={variant === 'white' ? "fill-white" : "fill-red-600"}
          letterSpacing="-1"
        >
          tramppa
        </text>
      )}
    </svg>
  );
};