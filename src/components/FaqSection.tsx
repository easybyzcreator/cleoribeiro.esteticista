import React, {useState} from 'react';
import {Instagram, Minus, Phone, Plus} from 'lucide-react';
import {FAQ_ITEMS, SITE_META} from '../data/siteContent';
import {MediaSlot} from './MediaSlot';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section id="faq" className="bg-[#F4F7F6] text-[#1E6A68] py-12 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Title + Cléo Ribeiro Card */}
          <div className="lg:col-span-5">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              <span className="text-[#2D9B93] mr-2" aria-hidden="true">·</span>
              PERGUNTAS FREQUENTES
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.2rem,3.9vw,3.3rem)] leading-[1.08] tracking-[-0.02em] font-normal">
              Antes da sua <em className="italic text-[#2D9B93]">primeira sessão.</em>
            </h2>
            <p className="mt-4 text-[14.5px] leading-relaxed text-[#275E5C] max-w-[36ch]">
              Ainda ficou com alguma dúvida? Ligue, envie mensagem ou fale pelo Instagram.
            </p>

            {/* Dark Petrol Owner Card */}
            <div className="mt-8 max-w-[370px] rounded-[22px] bg-[#1E6A68] text-[#F4F7F6] p-6">
              <div className="flex items-center gap-4">
                <MediaSlot
                  src={SITE_META.owner.imageUrl}
                  alt={SITE_META.owner.name}
                  tone={SITE_META.owner.tone}
                  initials={SITE_META.owner.initials}
                  variant="avatar"
                  className="h-14 w-14 rounded-full shrink-0 border border-[#F4F7F6]/20"
                />
                <div>
                  <h3 className="text-[16px] font-medium text-[#F4F7F6]">
                    {SITE_META.owner.name}
                  </h3>
                  <p className="text-[13px] text-[#BFD3D2]">
                    {SITE_META.owner.role}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <a
                  href={SITE_META.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#3A8783] bg-[#227471] py-2.5 text-[13px] font-medium text-[#F4F7F6] hover:bg-[#F4F7F6] hover:text-[#1E6A68] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  Ligar
                </a>
                <a
                  href={SITE_META.instagramHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#3A8783] bg-[#227471] py-2.5 text-[13px] font-medium text-[#F4F7F6] hover:bg-[#F4F7F6] hover:text-[#1E6A68] transition-colors"
                >
                  <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                  Instagram
                </a>
              </div>
            </div>
          </div>

          {/* Right Accordion */}
          <div className="lg:col-span-7 space-y-2">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`transition-colors ${
                    isOpen
                      ? 'rounded-[20px] bg-[#E8EFEE]'
                      : 'bg-transparent border-b border-[#D2DEDD]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-6 text-left cursor-pointer"
                  >
                    <span className="font-serif text-[23px] sm:text-[25px] leading-snug font-normal text-[#1E6A68]">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isOpen
                          ? 'bg-[#1E6A68] text-[#F4F7F6]'
                          : 'border border-[#8EC2BE] text-[#1E6A68] hover:border-[#1E6A68]'
                      }`}
                      aria-hidden="true"
                    >
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-0">
                      <p className="text-[14.5px] leading-relaxed text-[#275E5C] max-w-[60ch]">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
