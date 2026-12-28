import React, {useState} from 'react';
import {ArrowUpRight, MapPin} from 'lucide-react';
import {APPROACH_CONTENT, HERO_CONTENT, SITE_META, TREATMENTS} from '../data/siteContent';
import {MediaSlot} from './MediaSlot';

interface HeroSectionProps {
  onSelectHighlight: (treatmentId: string) => void;
  onExploreTreatments: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSelectHighlight,
  onExploreTreatments,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const featuredTreatment =
    TREATMENTS.find((t) => t.id === HERO_CONTENT.nextOpening.treatmentId) || TREATMENTS[0];
  const hasHeroPhoto = Boolean(SITE_META.heroImageUrl && !heroImgFailed);

  return (
    <div id="top" className="relative bg-[#1E6A68] text-[#F4F7F6] overflow-hidden">
      {/* DESKTOP ONLY: Foto cobrindo TODO o bloco verde (1 e 2) com rosto e queixo inteiros visíveis */}
      {hasHeroPhoto ? (
        <>
          <img
            src={SITE_META.heroImageUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="hidden md:block absolute inset-0 h-full w-full object-cover object-[46%_60%] scale-[1.16] origin-bottom blur-md opacity-60 pointer-events-none select-none"
          />
          <div className="hidden md:flex absolute inset-0 items-center justify-center pointer-events-none select-none overflow-hidden">
            <img
              src={SITE_META.heroImageUrl}
              alt="Cléo Ribeiro — Estética Facial e Corporal no Porto"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-auto max-w-none object-contain object-bottom scale-[1.12] origin-bottom [mask-image:linear-gradient(to_right,transparent_0%,black_7%,black_93%,transparent_100%)]"
            />
          </div>
          {/* Véu verde editorial translúcido no desktop sobre os dois blocos */}
          <div
            className="hidden md:block absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(21,78,76,0.54) 0%, rgba(30,106,104,0.20) 22%, rgba(30,106,104,0.22) 48%, rgba(30,106,104,0.42) 70%, rgba(30,106,104,0.70) 88%, #1E6A68 100%)',
            }}
          />
          <div
            className="hidden md:block absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 74% 66% at 50% 42%, rgba(45,155,147,0.03) 0%, rgba(21,78,76,0.22) 100%)',
            }}
          />
        </>
      ) : (
        <div
          className="hidden md:block absolute inset-0"
          style={{
            background:
              'linear-gradient(128deg, #1E6A68 0%, #2D9B93 48%, #21A68E 76%, #68B8B0 100%)',
          }}
          aria-hidden="true"
        />
      )}

      {/* Hero Viewport Wrapper */}
      <div className="relative w-full min-h-[90svh] lg:min-h-[94svh] overflow-hidden bg-[#1E6A68] md:bg-transparent">
        {/* MOBILE ONLY: Mantido exatamente como aprovado */}
        {hasHeroPhoto ? (
          <>
            <div className="md:hidden absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
              <img
                src={SITE_META.heroImageUrl}
                alt="Cléo Ribeiro — Estética Facial e Corporal no Porto"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover object-[46%_60%] scale-[1.14] origin-bottom"
              />
            </div>
            <div
              className="md:hidden absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(21,78,76,0.58) 0%, rgba(30,106,104,0.22) 26%, rgba(30,106,104,0.28) 56%, rgba(30,106,104,0.68) 82%, rgba(30,106,104,0.94) 95%, #1E6A68 100%)',
              }}
            />
            <div
              className="md:hidden absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 68% 60% at 50% 45%, rgba(45,155,147,0.08) 0%, rgba(21,78,76,0.34) 100%)',
              }}
            />
          </>
        ) : (
          <div
            className="md:hidden absolute inset-0"
            style={{
              background:
                'linear-gradient(128deg, #1E6A68 0%, #2D9B93 48%, #21A68E 76%, #68B8B0 100%)',
            }}
            aria-hidden="true"
          />
        )}

        {/* Hero Viewport Section */}
        <section className="relative z-10 mx-auto max-w-[1360px] min-h-[90svh] lg:min-h-[94svh] flex flex-col justify-end md:justify-between px-5 sm:px-8 lg:px-12 pt-28 sm:pt-44 pb-10 sm:pb-12 lg:pb-16">
          {/* Top-Left Floating Signature Protocol Card (Desktop / Tablet only) */}
          <div className="hidden md:flex justify-start">
            <button
              type="button"
              onClick={() => onSelectHighlight(featuredTreatment.id)}
              className="group w-full max-w-[360px] rounded-[20px] bg-[#185A58]/58 hover:bg-[#185A58]/78 backdrop-blur-md border border-[#F4F7F6]/20 p-5 text-left transition-all duration-200 cursor-pointer shadow-[0_14px_40px_rgba(18,62,60,0.3)]"
            >
              <div className="flex items-center justify-between gap-4 text-[12px] text-[#DCE9E8]/90">
                <span>{HERO_CONTENT.nextOpening.label}</span>
                <span className="font-medium text-[#9AD4CE]">
                  {HERO_CONTENT.nextOpening.timeframe}
                </span>
              </div>
              <p className="mt-2 font-serif text-[30px] leading-tight font-normal text-[#F4F7F6]">
                {HERO_CONTENT.nextOpening.slot}
              </p>
              <div className="mt-4 pt-3.5 border-t border-[#F4F7F6]/16 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <MediaSlot
                    src={SITE_META.owner.imageUrl}
                    alt={SITE_META.owner.name}
                    tone={SITE_META.owner.tone}
                    initials={SITE_META.owner.initials}
                    variant="avatar"
                    className="h-9 w-9 rounded-full shrink-0 border border-[#F4F7F6]/25"
                  />
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-medium text-[#F4F7F6] leading-snug">
                      Esteticista e Formadora com mais de 23 anos de experiência
                    </p>
                    <p className="text-[11.5px] text-[#C8DDDD]/90 truncate mt-0.5">
                      {HERO_CONTENT.nextOpening.meta}
                    </p>
                  </div>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F7F6] text-[#1E6A68] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </button>
          </div>

          {/* Monumental Two-Line Split Headline */}
          <div className="mt-auto pt-40 sm:pt-8 lg:pt-4 flex flex-col justify-end">
            <h1 className="font-serif font-normal tracking-[-0.025em] leading-[0.9] text-[#F4F7F6] drop-shadow-[0_4px_24px_rgba(14,56,54,0.35)]">
              <span className="block text-[clamp(3.4rem,10.5vw,8.8rem)]">
                {HERO_CONTENT.titleLineOne}
              </span>
              <span className="block italic text-[clamp(3.5rem,11.2vw,9.2rem)] sm:text-right pr-1 sm:pr-4 -mt-1 sm:-mt-3 lg:-mt-7 text-[#E5F0EF]">
                {HERO_CONTENT.titleLineTwo}
              </span>
            </h1>

            {/* Bottom-Left Subtext & Action */}
            <div className="mt-6 sm:mt-2 lg:-mt-16 max-w-md space-y-5">
              <p className="text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#E3EEEE]/95 max-w-[34ch] drop-shadow-[0_2px_12px_rgba(14,56,54,0.45)]">
                {HERO_CONTENT.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                <button
                  type="button"
                  onClick={onExploreTreatments}
                  className="rounded-full bg-[#F4F7F6] px-6 py-3 text-[13.5px] font-medium text-[#1E6A68] hover:bg-[#DCE9E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                >
                  {HERO_CONTENT.primaryCta}
                </button>
                <span className="inline-flex items-center gap-2 text-[13px] text-[#DCE9E8]/95 drop-shadow-[0_2px_10px_rgba(14,56,54,0.45)]">
                  <MapPin className="h-3.5 w-3.5 opacity-90 shrink-0" aria-hidden="true" />
                  <span>{HERO_CONTENT.priceNote}</span>
                </span>
              </div>
            </div>

            {/* Mobile only: Signature Protocol Card placed AFTER "Ver tratamentos" button */}
            <div className="md:hidden mt-7">
              <button
                type="button"
                onClick={() => onSelectHighlight(featuredTreatment.id)}
                className="group w-full rounded-[20px] bg-[#185A58]/72 hover:bg-[#185A58]/86 backdrop-blur-md border border-[#F4F7F6]/22 p-4 text-left transition-all duration-200 cursor-pointer shadow-[0_14px_40px_rgba(18,62,60,0.34)]"
              >
                <div className="flex items-center justify-between gap-4 text-[11.5px] text-[#DCE9E8]/90">
                  <span>{HERO_CONTENT.nextOpening.label}</span>
                  <span className="font-medium text-[#9AD4CE]">
                    {HERO_CONTENT.nextOpening.timeframe}
                  </span>
                </div>
                <p className="mt-1.5 font-serif text-[28px] leading-tight font-normal text-[#F4F7F6]">
                  {HERO_CONTENT.nextOpening.slot}
                </p>
                <div className="mt-3 pt-3 border-t border-[#F4F7F6]/16 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MediaSlot
                      src={SITE_META.owner.imageUrl}
                      alt={SITE_META.owner.name}
                      tone={SITE_META.owner.tone}
                      initials={SITE_META.owner.initials}
                      variant="avatar"
                      className="h-9 w-9 rounded-full shrink-0 border border-[#F4F7F6]/25"
                    />
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-[#F4F7F6] leading-snug">
                        Esteticista e Formadora com mais de 23 anos de experiência
                      </p>
                      <p className="text-[11px] text-[#C8DDDD]/90 truncate mt-0.5">
                        {HERO_CONTENT.nextOpening.meta}
                      </p>
                    </div>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F7F6] text-[#1E6A68]">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Sobre Cléo Ribeiro & Métricas — sólido no mobile, translúcido sobre a foto no desktop */}
      <section
        id="approach"
        className="relative z-10 bg-[#1E6A68] md:bg-transparent mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 pt-8 sm:pt-24 pb-10 sm:pb-28 border-t border-[#F4F7F6]/14 md:border-[#F4F7F6]/10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-3 pt-2">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#DCE9E8] drop-shadow-[0_1px_8px_rgba(14,56,54,0.45)]">
              <span className="text-[#68B8B0] mr-2" aria-hidden="true">·</span>
              {APPROACH_CONTENT.eyebrow}
            </p>
          </div>
          <div className="lg:col-span-9">
            <h2 className="font-serif text-[clamp(2rem,4.1vw,3.35rem)] leading-[1.12] tracking-[-0.015em] font-normal text-[#F4F7F6] drop-shadow-[0_2px_16px_rgba(14,56,54,0.45)]">
              {APPROACH_CONTENT.statementLead}{' '}
              <em className="italic text-[#9AD4CE]">{APPROACH_CONTENT.statementItalic}</em>{' '}
              {APPROACH_CONTENT.statementTail}
            </h2>

            <div className="mt-14 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
              {APPROACH_CONTENT.metrics.map((metric) => (
                <div
                  key={metric.value + metric.unit}
                  className="pt-5 border-t border-[#F4F7F6]/28"
                >
                  <p className="font-serif text-[clamp(2.4rem,3.6vw,3.25rem)] leading-none text-[#F4F7F6] tabular-nums drop-shadow-[0_2px_12px_rgba(14,56,54,0.4)]">
                    <span>{metric.value}</span>
                    <em className="italic font-normal text-[0.72em] ml-1 text-[#9AD4CE]">
                      {metric.unit}
                    </em>
                  </p>
                  <p className="mt-3 text-[13.5px] leading-snug text-[#DCE9E8] max-w-[23ch] drop-shadow-[0_1px_8px_rgba(14,56,54,0.45)]">
                    {metric.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
