import React, {useEffect, useState} from 'react';
import type {EditorialTone} from '../data/siteContent';

interface MediaSlotProps {
  src?: string;
  alt: string;
  tone?: EditorialTone;
  initials?: string;
  variant?: 'scene' | 'portrait' | 'avatar';
  className?: string;
  imgClassName?: string;
  children?: React.ReactNode;
}

const TONE_PALETTES: Record<
  EditorialTone,
  {bg: string; light: string; accent: string}
> = {
  hero: {
    bg: 'linear-gradient(128deg, #1E6A68 0%, #2D9B93 48%, #21A68E 76%, #68B8B0 100%)',
    light: 'rgba(104, 184, 176, 0.36)',
    accent: 'rgba(33, 166, 142, 0.34)',
  },
  'teal-mist': {
    bg: 'linear-gradient(145deg, #68B8B0 0%, #2D9B93 52%, #1E6A68 100%)',
    light: 'rgba(244, 250, 249, 0.44)',
    accent: 'rgba(33, 166, 142, 0.24)',
  },
  'sage-spa': {
    bg: 'linear-gradient(155deg, #88CBC4 0%, #68B8B0 46%, #1E6A68 100%)',
    light: 'rgba(240, 248, 247, 0.4)',
    accent: 'rgba(45, 155, 147, 0.26)',
  },
  'deep-petrol': {
    bg: 'linear-gradient(150deg, #2D9B93 0%, #1E6A68 58%, #154E4C 100%)',
    light: 'rgba(104, 184, 176, 0.28)',
    accent: 'rgba(33, 166, 142, 0.24)',
  },
  eucalyptus: {
    bg: 'linear-gradient(155deg, #A4D5CF 0%, #68B8B0 50%, #2D9B93 100%)',
    light: 'rgba(245, 251, 250, 0.42)',
    accent: 'rgba(30, 106, 104, 0.2)',
  },
  'twilight-teal': {
    bg: 'linear-gradient(145deg, #154E4C 0%, #1E6A68 48%, #2D9B93 88%, #21A68E 100%)',
    light: 'rgba(104, 184, 176, 0.24)',
    accent: 'rgba(33, 166, 142, 0.28)',
  },
  'soft-linen': {
    bg: 'linear-gradient(145deg, #DCECE9 0%, #68B8B0 56%, #2D9B93 100%)',
    light: 'rgba(248, 252, 251, 0.48)',
    accent: 'rgba(30, 106, 104, 0.16)',
  },
  'card-teal-1': {
    bg: 'linear-gradient(165deg, #68B8B0 0%, #2D9B93 54%, #1E6A68 100%)',
    light: 'rgba(244, 250, 249, 0.42)',
    accent: 'rgba(30, 106, 104, 0.22)',
  },
  'card-teal-2': {
    bg: 'linear-gradient(165deg, #68B8B0 0%, #21A68E 52%, #1E6A68 100%)',
    light: 'rgba(246, 251, 250, 0.4)',
    accent: 'rgba(33, 166, 142, 0.24)',
  },
  'card-sage-1': {
    bg: 'linear-gradient(165deg, #A2D4CE 0%, #68B8B0 50%, #2D9B93 100%)',
    light: 'rgba(248, 252, 251, 0.42)',
    accent: 'rgba(30, 106, 104, 0.2)',
  },
  'card-sage-2': {
    bg: 'linear-gradient(165deg, #88C6BF 0%, #2D9B93 56%, #1E6A68 100%)',
    light: 'rgba(244, 250, 249, 0.38)',
    accent: 'rgba(30, 106, 104, 0.22)',
  },
  'card-aqua': {
    bg: 'linear-gradient(165deg, #CBE5E1 0%, #68B8B0 52%, #2D9B93 100%)',
    light: 'rgba(250, 253, 252, 0.48)',
    accent: 'rgba(33, 166, 142, 0.18)',
  },
  'card-mist': {
    bg: 'linear-gradient(165deg, #D8ECEA 0%, #68B8B0 62%, #2D9B93 100%)',
    light: 'rgba(250, 253, 252, 0.46)',
    accent: 'rgba(45, 155, 147, 0.18)',
  },
  'card-deep': {
    bg: 'linear-gradient(165deg, #21A68E 0%, #2D9B93 36%, #1E6A68 100%)',
    light: 'rgba(104, 184, 176, 0.32)',
    accent: 'rgba(21, 78, 76, 0.32)',
  },
  'card-sand': {
    bg: 'linear-gradient(165deg, #D6EAE7 0%, #68B8B0 56%, #1E6A68 100%)',
    light: 'rgba(248, 251, 250, 0.44)',
    accent: 'rgba(33, 166, 142, 0.2)',
  },
};

export const MediaSlot: React.FC<MediaSlotProps> = ({
  src,
  alt,
  tone = 'teal-mist',
  initials,
  variant = 'scene',
  className = '',
  imgClassName = '',
  children,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setImgFailed(false);
    setRetryCount(0);
  }, [src]);

  const trimmedSrc = src?.trim() || '';
  const resolvedSrc =
    trimmedSrc && retryCount > 0
      ? `${trimmedSrc}${trimmedSrc.includes('?') ? '&' : '?'}retry=${retryCount}`
      : trimmedSrc;
  const showRealImage = Boolean(resolvedSrc && !imgFailed);
  const palette = TONE_PALETTES[tone];

  const hasObjectFit = /\bobject-(cover|contain|fill|none|scale-down)\b/.test(imgClassName);
  const hasObjectPos = /\bobject-(top|bottom|center|left|right|\[)/.test(imgClassName);
  const resolvedFit = hasObjectFit ? '' : 'object-cover';
  const resolvedPos = hasObjectPos ? '' : variant === 'avatar' ? 'object-top' : '';

  const retryTimerRef = React.useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
    };
  }, [src]);

  const handleImgError = () => {
    if (retryCount < 2 && /^https?:\/\//i.test(trimmedSrc)) {
      const nextRetry = retryCount + 1;
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
      retryTimerRef.current = window.setTimeout(() => {
        setRetryCount(nextRetry);
      }, 350 * nextRetry);
    } else {
      setImgFailed(true);
    }
  };

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={showRealImage ? undefined : {background: palette.bg}}
      role={showRealImage ? undefined : 'img'}
      aria-label={showRealImage ? undefined : alt}
    >
      {showRealImage ? (
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={variant === 'avatar' ? 'lazy' : 'eager'}
          onError={handleImgError}
          className={`absolute inset-0 h-full w-full ${resolvedFit} ${resolvedPos} ${imgClassName}`.trim()}
        />
      ) : (
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 68% 58% at ${
                variant === 'portrait' ? '32% 20%' : '74% 26%'
              }, ${palette.light} 0%, transparent 72%)`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 20% 85%, ${palette.accent} 0%, transparent 60%)`,
            }}
          />

          <svg className="absolute inset-0 h-full w-full opacity-[0.06] mix-blend-overlay">
            <filter id={`grain-${tone}-${variant}`}>
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter={`url(#grain-${tone}-${variant})`} />
          </svg>

          {variant === 'scene' && (
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 800 560"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
            >
              <polygon
                points="460,0 800,0 800,420 340,560"
                fill="rgba(244,250,249,0.08)"
              />
              {/* Delicate organic curve motif inspired by Cléo's brand cards */}
              <path
                d="M520 560V210C520 128 575 72 644 72C713 72 768 128 768 210V560"
                stroke="rgba(244,250,249,0.2)"
                strokeWidth="1.25"
              />
              <circle
                cx="644"
                cy="240"
                r="82"
                stroke="rgba(244,250,249,0.12)"
                strokeWidth="1"
              />
              <path
                d="M685 520C682 455 660 398 634 342"
                stroke="rgba(30,106,104,0.2)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M663 442C632 432 608 412 595 384C626 385 654 404 663 442Z"
                fill="rgba(30,106,104,0.13)"
              />
              <path
                d="M652 396C678 378 708 374 730 385C704 406 675 410 652 396Z"
                fill="rgba(30,106,104,0.11)"
              />
              <path
                d="M0 445C110 422 215 446 310 560H0V445Z"
                fill="rgba(21,78,76,0.14)"
              />
            </svg>
          )}

          {variant === 'portrait' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <svg
                className="h-full w-full"
                viewBox="0 0 360 480"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
              >
                <circle
                  cx="180"
                  cy="210"
                  r="102"
                  stroke="rgba(244,250,249,0.28)"
                  strokeWidth="1.2"
                />
                <circle
                  cx="180"
                  cy="210"
                  r="76"
                  fill="rgba(244,250,249,0.08)"
                />
                <path
                  d="M0 400C90 365 270 435 360 390V480H0V400Z"
                  fill="rgba(21,78,76,0.12)"
                />
              </svg>
              {initials && (
                <span className="absolute top-[43.75%] -translate-y-1/2 font-serif italic text-[42px] tracking-[0.04em] font-normal text-[#F4F7F6]/90">
                  {initials}
                </span>
              )}
            </div>
          )}

          {variant === 'avatar' && initials && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-serif italic text-[16px] font-medium tracking-[0.03em] text-[#F4F7F6]">
                {initials}
              </span>
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
};
