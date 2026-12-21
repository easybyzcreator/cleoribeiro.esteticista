import React, {useState} from 'react';
import {
  ChevronDown,
  MapPin,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import {FEES_CONTENT, SITE_META} from '../data/siteContent';
import {displayPriceLabel, type ManagedService} from '../types/agenda';
import {MediaSlot} from './MediaSlot';

interface FeesSectionProps {
  liveServices?: ManagedService[];
}

export const FeesSection: React.FC<FeesSectionProps> = ({liveServices}) => {
  const [showTable, setShowTable] = useState(false);

  const tableRows =
    liveServices && liveServices.length > 0
      ? liveServices.map((s) => ({
          id: s.id,
          service: s.name,
          category: s.category,
          duration: s.durationLabel,
          fee: displayPriceLabel(s.priceLabel),
          notes: s.notes || '—',
        }))
      : FEES_CONTENT.table.map((row, idx) => ({id: String(idx), ...row}));

  const badgeIcons = [Sparkles, MessageCircle, MapPin];
  const stepIcons = [Sparkles, MessageCircle, MapPin];

  return (
    <section id="fees" className="relative bg-[#154E4C] text-[#F4F7F6] overflow-hidden">
      <MediaSlot
        src={SITE_META.feesImageUrl}
        alt="Ambiente tranquilo do espaço Cléo Ribeiro no Porto"
        tone="twilight-teal"
        variant="scene"
        className="w-full"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(120deg, rgba(21,78,76,0.92) 0%, rgba(30,106,104,0.72) 52%, rgba(21,78,76,0.82) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-12 sm:py-28 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
            {/* Left Heading & Badges */}
            <div className="lg:col-span-6">
              <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#BFD3D2]">
                <span className="text-[#68B8B0] mr-2" aria-hidden="true">·</span>
                {FEES_CONTENT.eyebrow}
              </p>
              <h2 className="mt-4 font-serif text-[clamp(2.5rem,4.8vw,3.9rem)] leading-[1.04] tracking-[-0.02em] font-normal text-[#F4F7F6]">
                {FEES_CONTENT.titleLead}{' '}
                <em className="italic text-[#9AD4CE]">{FEES_CONTENT.titleItalic}</em>
              </h2>
              <p className="mt-5 text-[15.5px] leading-relaxed text-[#CFE0DF] max-w-[46ch]">
                {FEES_CONTENT.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[13px] text-[#E0ECEB]">
                {FEES_CONTENT.badges.map((badge, i) => {
                  const Icon = badgeIcons[i] || Sparkles;
                  return (
                    <span key={badge} className="inline-flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-[#68B8B0]" aria-hidden="true" />
                      {badge}
                    </span>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowTable((prev) => !prev)}
                aria-expanded={showTable}
                className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#F4F7F6]/32 px-6 py-3 text-[13.5px] font-medium text-[#F4F7F6] hover:bg-[#F4F7F6] hover:text-[#1E6A68] transition-colors cursor-pointer"
              >
                <span>{showTable ? 'Ocultar tabela' : FEES_CONTENT.ctaLabel}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    showTable ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Right Frosted Card */}
            <div className="lg:col-span-6">
              <div className="rounded-[26px] bg-[#185A58]/60 backdrop-blur-lg border border-[#F4F7F6]/16 p-7 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#BFD3D2]">
                  {FEES_CONTENT.cardEyebrow}
                </p>
                <h3 className="mt-3 font-serif text-[clamp(1.9rem,3vw,2.5rem)] leading-tight font-normal text-[#F4F7F6]">
                  {FEES_CONTENT.cardTitle}
                </h3>

                <div className="mt-8 space-y-6 relative">
                  <div
                    className="absolute left-[19px] top-5 bottom-5 w-px bg-[#F4F7F6]/18"
                    aria-hidden="true"
                  />
                  {FEES_CONTENT.steps.map((step, idx) => {
                    const Icon = stepIcons[idx] || Sparkles;
                    return (
                      <div key={step.title} className="relative flex items-start gap-4">
                        <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#227471] border border-[#F4F7F6]/20 text-[#F4F7F6]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="pt-0.5">
                          <h4 className="text-[15px] font-medium text-[#F4F7F6]">
                            {step.title}
                          </h4>
                          <p className="mt-1 text-[13.5px] leading-relaxed text-[#C4D6D5]">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Transparent Fee Table */}
          {showTable && (
            <div className="mt-12 rounded-[24px] bg-[#185A58]/88 backdrop-blur-md border border-[#F4F7F6]/16 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 border-b border-[#F4F7F6]/15">
                <h3 className="font-serif text-[26px] font-normal text-[#F4F7F6]">
                  Resumo de tratamentos e valores
                </h3>
                <p className="text-[12.5px] text-[#BFD3D2]">
                  Valores e durações atualizados pelo painel administrativo
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#F4F7F6]/12 text-[11px] uppercase tracking-[0.12em] text-[#BFD3D2]">
                      <th className="py-3.5 pr-4 font-medium">Tratamento</th>
                      <th className="py-3.5 pr-4 font-medium">Área</th>
                      <th className="py-3.5 pr-4 font-medium">Duração</th>
                      <th className="py-3.5 pr-4 font-medium">Valor</th>
                      <th className="py-3.5 font-medium">Notas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4F7F6]/10 text-[14px]">
                    {tableRows.map((row) => (
                      <tr key={row.id}>
                        <td className="py-4 pr-4 font-medium text-[#F4F7F6]">{row.service}</td>
                        <td className="py-4 pr-4 text-[#CFE0DF]">{row.category}</td>
                        <td className="py-4 pr-4 text-[#CFE0DF] tabular-nums">{row.duration}</td>
                        <td className="py-4 pr-4 font-serif text-[19px] text-[#F4F7F6] whitespace-nowrap">
                          {row.fee}
                        </td>
                        <td className="py-4 text-[#BFD3D2]">{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-5 pt-4 border-t border-[#F4F7F6]/12 text-[13px] text-[#BFD3D2]">
                {FEES_CONTENT.cancellationPolicy}
              </p>
            </div>
          )}

          {/* Bottom Hairline Divider */}
          <div className="mt-16 sm:mt-20 flex items-center gap-5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#BFD3D2]">
            <span>VALORES</span>
            <span className="h-px flex-1 bg-[#F4F7F6]/24" aria-hidden="true" />
            <span>AGENDAMENTOS</span>
          </div>
        </div>
      </MediaSlot>
    </section>
  );
};
