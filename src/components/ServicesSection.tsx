import React from 'react';
import {ArrowUpRight} from 'lucide-react';
import {SERVICES, type ServiceCategoryCard} from '../data/siteContent';
import {MediaSlot} from './MediaSlot';

interface ServicesSectionProps {
  onSelectService: (service: ServiceCategoryCard) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({onSelectService}) => {
  return (
    <section id="services" className="bg-[#F4F7F6] text-[#1E6A68] py-12 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              <span className="text-[#2D9B93] mr-2" aria-hidden="true">·</span>
              SERVIÇOS
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] tracking-[-0.02em] font-normal">
              Duas áreas, <em className="italic text-[#2D9B93]">cuidado completo.</em>
            </h2>
          </div>
          <p className="text-[14.5px] leading-relaxed text-[#275E5C] max-w-[34ch]">
            Protocolos faciais para iluminar e renovar o rosto, e tratamentos corporais
            para drenar, modelar e suavizar estrias.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7">
          {SERVICES.map((service) => (
            <button
              key={service.id}
              type="button"
              onClick={() => onSelectService(service)}
              className="group relative text-left rounded-[26px] overflow-hidden cursor-pointer focus-visible:outline-offset-4"
            >
              <MediaSlot
                src={service.imageUrl}
                alt={service.title}
                tone={service.tone}
                variant="scene"
                imgClassName="scale-[1.04] object-center"
                className="w-full min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] flex flex-col justify-between p-7 sm:p-10 transition-transform duration-500 group-hover:scale-[1.015]"
              >
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(21,78,76,0.58) 0%, rgba(21,78,76,0.22) 48%, rgba(21,78,76,0.82) 100%)',
                  }}
                />

                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div className="flex-1 text-center pl-10">
                    <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#DCE9E8]/92 tabular-nums">
                      {service.meta}
                    </p>
                    <h3 className="mt-3 font-serif text-[clamp(2.25rem,3.8vw,3.4rem)] leading-[1.02] font-normal text-[#F4F7F6]">
                      {service.title}
                    </h3>
                  </div>
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F4F7F6]/38 text-[#F4F7F6] bg-[#1E6A68]/25 backdrop-blur-sm transition-all duration-200 group-hover:bg-[#F4F7F6] group-hover:text-[#1E6A68]"
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                {/* Compact preview of treatments right inside card for immediate readability */}
                <div className="relative z-10 max-w-md mx-auto text-center space-y-4">
                  <p className="text-[15px] leading-relaxed text-[#F4F7F6]/95">
                    {service.description}
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-[#C7DDDD]">
                    {service.items.slice(0, 4).join(' · ')} e mais
                  </p>
                </div>
              </MediaSlot>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
