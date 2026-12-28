import React, {useMemo, useState} from 'react';
import {ArrowUpRight, Flower2, Sparkles, Waves} from 'lucide-react';
import {TREATMENTS, type TreatmentItem} from '../data/siteContent';
import {displayPriceLabel, type ManagedService} from '../types/agenda';
import {MediaSlot} from './MediaSlot';

type FilterMode = 'Todos' | 'Facial' | 'Corporal';

interface TherapistsSectionProps {
  onSelectTreatment: (treatment: TreatmentItem) => void;
  liveServices?: ManagedService[];
}

export const TherapistsSection: React.FC<TherapistsSectionProps> = ({
  onSelectTreatment,
  liveServices,
}) => {
  const [filter, setFilter] = useState<FilterMode>('Todos');
  const [showAll, setShowAll] = useState(false);

  const mergedTreatments = useMemo<TreatmentItem[]>(() => {
    if (!liveServices || liveServices.length === 0) return TREATMENTS;
    const baseById = new Map(TREATMENTS.map((t) => [t.id, t]));
    return liveServices.map((svc, idx) => {
      const existing = baseById.get(svc.id);
      if (existing) {
        return {
          ...existing,
          name: svc.name,
          category: svc.category,
          priceLabel: displayPriceLabel(svc.priceLabel),
          durationLabel: svc.durationLabel,
          subtitle: svc.notes || existing.subtitle,
          description: svc.description || existing.description,
          imageUrl: svc.imageUrl || existing.imageUrl,
        };
      }
      const initials = svc.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('');
      return {
        id: svc.id,
        name: svc.name,
        subtitle: svc.notes || svc.category,
        category: svc.category,
        tag: svc.category,
        highlightBadge: svc.durationLabel,
        durationLabel: svc.durationLabel,
        priceLabel: displayPriceLabel(svc.priceLabel),
        description:
          svc.description || svc.notes || 'Protocolo personalizado no estúdio Cléo Ribeiro no Porto.',
        benefits: ['Atendimento individualizado no Porto', `Duração: ${svc.durationLabel}`],
        recommendedFor: 'Avaliação conforme seu objetivo.',
        imageUrl: svc.imageUrl || '',
        tone: idx % 2 === 0 ? 'card-teal-1' : 'card-sage-1',
        initials: initials || 'CR',
      };
    });
  }, [liveServices]);

  const filtered = useMemo(() => {
    if (filter === 'Todos') return mergedTreatments;
    return mergedTreatments.filter((t) => t.category === filter);
  }, [filter, mergedTreatments]);

  const facialCount = mergedTreatments.filter((t) => t.category === 'Facial').length;
  const corporalCount = mergedTreatments.filter((t) => t.category === 'Corporal').length;

  const displayed = showAll ? filtered : filtered.slice(0, 4);

  const filterButtons: Array<{mode: FilterMode; label: string; icon: React.ReactNode}> = [
    {
      mode: 'Todos',
      label: `Todos (${mergedTreatments.length})`,
      icon: <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      mode: 'Facial',
      label: `Facial (${facialCount})`,
      icon: <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      mode: 'Corporal',
      label: `Corporal (${corporalCount})`,
      icon: <Waves className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  return (
    <section id="therapists" className="bg-[#F4F7F6] text-[#1E6A68] py-12 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              <span className="text-[#2D9B93] mr-2" aria-hidden="true">·</span>
              ESTÉTICA FACIAL E CORPORAL
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.15rem,4vw,3.4rem)] leading-[1.08] tracking-[-0.02em] font-normal">
              Dezesseis tratamentos,{' '}
              <em className="italic text-[#2D9B93]">um só padrão de cuidado.</em>
            </h2>
          </div>

          {/* Interactive Filter Toggle */}
          <div
            role="tablist"
            aria-label="Filtrar tratamentos por categoria"
            className="inline-flex items-center gap-1 rounded-full bg-[#E5EEED] p-1 border border-[#CFDCDC] self-start md:self-auto"
          >
            {filterButtons.map((btn) => {
              const active = filter === btn.mode;
              return (
                <button
                  key={btn.mode}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(btn.mode);
                    if (btn.mode !== 'Todos') setShowAll(true);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#FCFEFD] text-[#1E6A68] shadow-[0_2px_8px_rgba(30,106,104,0.08)]'
                      : 'text-[#3B6F6D] hover:text-[#1E6A68]'
                  }`}
                >
                  {btn.icon}
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-Column Editorial Treatment Card Grid */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {displayed.map((treatment) => (
            <article key={treatment.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onSelectTreatment(treatment)}
                className="text-left flex flex-col h-full cursor-pointer focus-visible:outline-offset-4 rounded-[20px]"
              >
                <MediaSlot
                  src={treatment.imageUrl}
                  alt={treatment.name}
                  tone={treatment.tone}
                  initials={treatment.initials}
                  variant="portrait"
                  imgClassName="object-top"
                  className="w-full aspect-[3/4] rounded-[20px] transition-transform duration-300 group-hover:-translate-y-1"
                >
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(21,78,76,0.32) 0%, transparent 28%, transparent 72%, rgba(21,78,76,0.28) 100%)',
                    }}
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-[#1E6A68]/72 backdrop-blur-sm px-3 py-1 text-[11.5px] font-medium text-[#F4F7F6] tracking-[0.01em]">
                    {treatment.highlightBadge}
                  </span>
                  <span
                    className="absolute right-3.5 bottom-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F7F6]/90 text-[#1E6A68] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </MediaSlot>

                <div className="mt-4 flex flex-col flex-1">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <h3 className="font-serif text-[23px] leading-tight font-medium text-[#1E6A68] group-hover:text-[#2D9B93] transition-colors">
                      {treatment.name}
                    </h3>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#3B6F6D]">
                    {treatment.subtitle} · {treatment.category}
                  </p>
                  <p className="mt-2 font-serif text-[19px] text-[#1E6A68]">
                    {treatment.priceLabel}
                    {treatment.durationLabel && treatment.durationLabel !== treatment.category && (
                      <span className="ml-2 font-sans text-[12.5px] font-normal text-[#3B6F6D] tabular-nums">
                        · {treatment.durationLabel}
                      </span>
                    )}
                  </p>
                </div>
              </button>
            </article>
          ))}
        </div>

        {/* Expand / Collapse All Button */}
        {filtered.length > 4 && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="rounded-full border border-[#8EC2BE] px-7 py-3 text-[13.5px] font-medium text-[#1E6A68] hover:bg-[#1E6A68] hover:text-[#F4F7F6] hover:border-[#1E6A68] transition-colors cursor-pointer"
            >
              {showAll
                ? 'Mostrar menos tratamentos'
                : `Ver todos os ${filtered.length} tratamentos`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
