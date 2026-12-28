import React from 'react';
import {Award, CalendarCheck, Check, Clock, MessageCircle} from 'lucide-react';
import {FORMACOES_CONTENT} from '../data/siteContent';
import {useStudioWhatsapp} from '../hooks/useStudioWhatsapp';
import {DEFAULT_STUDIO_WHATSAPP_PHONE, buildWhatsAppHref} from '../types/agenda';
import {MediaSlot} from './MediaSlot';

export const FormacoesSection: React.FC = () => {
  const studioWhatsapp = useStudioWhatsapp();
  const targetPhone = studioWhatsapp.phoneDisplay || DEFAULT_STUDIO_WHATSAPP_PHONE;

  return (
    <section
      id="formacoes"
      className="bg-[#E8EFEE] text-[#1E6A68] py-12 sm:py-28 lg:py-32 border-t border-[#CFDCDC]"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Top Editorial Intro + Feature Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              <span className="text-[#2D9B93] mr-2" aria-hidden="true">·</span>
              {FORMACOES_CONTENT.eyebrow}
            </p>
            <h2 className="font-serif text-[clamp(2.2rem,4.1vw,3.5rem)] leading-[1.06] tracking-[-0.02em] font-normal text-[#1E6A68]">
              {FORMACOES_CONTENT.titleLead}{' '}
              <em className="italic text-[#2D9B93]">{FORMACOES_CONTENT.titleItalic}</em>
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#275E5C] max-w-[54ch]">
              {FORMACOES_CONTENT.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
              <div className="inline-flex items-center gap-2.5 rounded-[14px] bg-[#FCFEFD] border border-[#CFDCDC] px-4 py-2.5 text-[13px] text-[#1E6A68]">
                <CalendarCheck className="h-4 w-4 shrink-0 text-[#2D9B93]" aria-hidden="true" />
                <span className="font-medium">{FORMACOES_CONTENT.scheduleNote}</span>
              </div>
              <div className="inline-flex items-center gap-2.5 rounded-[14px] bg-[#1E6A68] px-4 py-2.5 text-[13px] text-[#F4F7F6]">
                <Award className="h-4 w-4 shrink-0 text-[#9AD4CE]" aria-hidden="true" />
                <span className="font-medium">{FORMACOES_CONTENT.certBadge}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-[380px]">
              <MediaSlot
                src={FORMACOES_CONTENT.imageUrl}
                alt="Formação presencial com Cléo Ribeiro"
                tone="card-teal-1"
                initials="CR"
                variant="portrait"
                imgClassName="object-cover object-top"
                className="w-full aspect-[3/4] rounded-[24px] shadow-[0_18px_45px_-22px_rgba(21,78,76,0.38)] border border-[#CFDCDC]"
              >
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent 62%, rgba(21,78,76,0.68) 100%)',
                  }}
                />
                <div className="absolute inset-x-5 bottom-5 text-[#F4F7F6]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#BFE5E0]">
                    Porto · Portugal
                  </p>
                  <p className="mt-0.5 font-serif text-[23px] leading-tight">
                    Aulas individuais e práticas
                  </p>
                </div>
              </MediaSlot>
            </div>
          </div>
        </div>

        {/* 2x2 Formations Cards Grid */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {FORMACOES_CONTENT.items.map((item) => {
            const waMsg = `Olá Cléo! Estava no site e tenho interesse na ${item.title}. Poderia me passar mais informações sobre valores e marcação?`;
            const waHref = buildWhatsAppHref(targetPhone, waMsg);

            return (
              <article
                key={item.id}
                className="flex flex-col rounded-[22px] bg-[#FCFEFD] border border-[#CFDCDC] p-6 sm:p-7 shadow-[0_12px_30px_-24px_rgba(21,78,76,0.22)] hover:border-[#68B8B0] transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[#2D9B93]">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">{item.duration}</span>
                  </span>
                  <span className="text-[11.5px] font-medium text-[#5B817F]">
                    Aula individual
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-[28px] sm:text-[30px] leading-[1.12] font-medium text-[#1E6A68]">
                  {item.title}
                </h3>

                <p className="mt-3 text-[14.5px] leading-relaxed text-[#275E5C]">
                  {item.description}
                </p>

                <ul className="mt-5 space-y-2 border-t border-[#E3ECEB] pt-4 text-[13.5px] text-[#1E6A68]">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <Check
                        className="h-4 w-4 shrink-0 text-[#21A68E] mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-6">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-[#1E6A68] hover:bg-[#21A68E] text-[#F4F7F6] px-6 py-3 text-[13.5px] font-medium transition-colors shadow-sm"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Tenho interesse nesta formação</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-8 text-center text-[13.5px] text-[#3B6F6D]">
          {FORMACOES_CONTENT.footnote}
        </p>
      </div>
    </section>
  );
};
