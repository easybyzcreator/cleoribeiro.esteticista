import React from 'react';
import {JOURNAL_ARTICLES, type JournalArticle} from '../data/siteContent';
import {MediaSlot} from './MediaSlot';

interface JournalSectionProps {
  onSelectArticle: (article: JournalArticle) => void;
  onShowAllArticles: () => void;
}

export const JournalSection: React.FC<JournalSectionProps> = ({
  onSelectArticle,
  onShowAllArticles,
}) => {
  return (
    <section id="journal" className="bg-[#F4F7F6] text-[#1E6A68] py-10 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              <span className="text-[#2D9B93] mr-2" aria-hidden="true">·</span>
              DICAS DA CLÉO
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] tracking-[-0.02em] font-normal">
              Leituras para cuidar <em className="italic text-[#2D9B93]">todos os dias.</em>
            </h2>
          </div>

          <button
            type="button"
            onClick={onShowAllArticles}
            className="self-start sm:self-auto rounded-full border border-[#8EC2BE] px-6 py-2.5 text-[13.5px] font-medium text-[#1E6A68] hover:bg-[#1E6A68] hover:text-[#F4F7F6] hover:border-[#1E6A68] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Todos os artigos
          </button>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
          {JOURNAL_ARTICLES.map((article) => (
            <article key={article.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onSelectArticle(article)}
                className="text-left flex flex-col h-full cursor-pointer rounded-[22px] focus-visible:outline-offset-4"
              >
                <MediaSlot
                  src={article.imageUrl}
                  alt={article.title}
                  tone={article.tone}
                  variant="scene"
                  imgClassName="object-[50%_20%]"
                  className="w-full aspect-[4/4.3] rounded-[22px] transition-transform duration-300 group-hover:-translate-y-1"
                />

                <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.13em] text-[#3B6F6D]">
                  {article.category}
                  <span className="mx-2 opacity-60" aria-hidden="true">·</span>
                  {article.readTime}
                </p>

                <h3 className="mt-2 font-serif text-[26px] leading-[1.16] font-normal text-[#1E6A68] group-hover:text-[#2D9B93] transition-colors">
                  {article.title}
                </h3>

                <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#275E5C]">
                  {article.excerpt}
                </p>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
