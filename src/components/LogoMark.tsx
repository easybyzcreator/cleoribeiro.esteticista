import React, {useState} from 'react';
import {SITE_META} from '../data/siteContent';

interface LogoMarkProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

const LOCAL_LOGO_FALLBACK = '/src/assets/images/logo_cleo_ribeiro.jpg';

/**
 * Logo oficial da Cléo Ribeiro hospedado localmente para carregamento imediato.
 */
export const LogoMark: React.FC<LogoMarkProps> = ({
  variant = 'dark',
  compact = false,
  className = '',
}) => {
  const [src, setSrc] = useState(SITE_META.logoUrl);

  const handleError = () => {
    if (src !== LOCAL_LOGO_FALLBACK) {
      setSrc(LOCAL_LOGO_FALLBACK);
    }
  };

  if (variant === 'light') {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full bg-white border border-[#CFDCDC]/80 shadow-md shrink-0 overflow-hidden ${
          compact ? 'h-12 w-12' : 'h-[76px] w-[76px] sm:h-24 sm:w-24'
        } ${className}`}
      >
        <img
          src={src}
          alt="Cléo Ribeiro - esteticista e formadora"
          referrerPolicy="no-referrer"
          onError={handleError}
          className="h-full w-full object-contain object-center p-[2px] rounded-full"
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`inline-flex items-center justify-center rounded-full bg-white border border-[#CFDCDC]/70 overflow-hidden shrink-0 ${
          compact ? 'h-11 w-11 sm:h-12 sm:w-12' : 'h-14 w-14 sm:h-16 sm:w-16'
        }`}
      >
        <img
          src={src}
          alt="Cléo Ribeiro - esteticista e formadora"
          referrerPolicy="no-referrer"
          onError={handleError}
          className="h-full w-full object-contain object-center p-[2px] rounded-full"
        />
      </span>
      <span className="font-serif text-[21px] leading-none font-medium text-[#1E6A68] hidden sm:inline">
        Cléo Ribeiro
      </span>
    </span>
  );
};
