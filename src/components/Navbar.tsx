import React, {useEffect, useState} from 'react';
import {Menu, Phone, X} from 'lucide-react';
import {NAV_LINKS, SITE_META} from '../data/siteContent';
import {LogoMark} from './LogoMark';
import {PWAInstallButton} from './PWAInstallButton';

interface NavbarProps {
  onTalkToUs: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({onTalkToUs}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 56);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled ? 'px-4 pt-3 sm:px-6' : 'px-4 pt-4 sm:px-8 lg:px-12'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled
              ? 'max-w-[1160px] rounded-full bg-[#F4F7F6]/92 px-5 py-2 sm:px-7 backdrop-blur-md border border-[#CFDCDC]/90 shadow-[0_10px_30px_rgba(30,106,104,0.1)] text-[#1E6A68]'
              : 'max-w-[1360px] py-2 text-[#F4F7F6]'
          }`}
        >
          {/* Left Zone: Desktop Nav Links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 lg:gap-7 flex-1 min-w-0"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-opacity hover:opacity-100 underline-offset-4 hover:underline ${
                  scrolled
                    ? 'text-[#1E6A68]/85 hover:text-[#1E6A68]'
                    : 'text-[#F4F7F6]/92 hover:text-[#F4F7F6]'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Center Zone: Official Cléo Ribeiro Logo */}
          <a
            href="#top"
            aria-label="Cléo Ribeiro — início"
            className="flex items-center md:justify-center shrink-0 focus-visible:outline-offset-4"
          >
            <LogoMark variant={scrolled ? 'dark' : 'light'} compact={scrolled} />
          </a>

          {/* Right Zone: Phone + Primary CTA */}
          <div className="hidden md:flex items-center justify-end gap-5 flex-1 shrink-0">
            <a
              href={SITE_META.phoneHref}
              className={`hidden lg:inline-flex items-center gap-2 text-[13.5px] font-medium tabular-nums whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 ${
                scrolled ? 'text-[#1E6A68]' : 'text-[#F4F7F6]'
              }`}
            >
              <Phone className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
              {SITE_META.phoneDisplay}
            </a>
            <button
              type="button"
              onClick={onTalkToUs}
              className={`rounded-full px-5 py-2.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                scrolled
                  ? 'bg-[#1E6A68] text-[#F4F7F6] hover:bg-[#2D9B93]'
                  : 'bg-[#F4F7F6] text-[#1E6A68] hover:bg-[#E1ECEB]'
              }`}
            >
              Agendar
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onTalkToUs}
              className={`rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                scrolled
                  ? 'bg-[#1E6A68] text-[#F4F7F6]'
                  : 'bg-[#F4F7F6] text-[#1E6A68]'
              }`}
            >
              Agendar
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menu"
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                scrolled
                  ? 'border border-[#CFDCDC] text-[#1E6A68]'
                  : 'border border-[#F4F7F6]/30 text-[#F4F7F6]'
              }`}
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1E6A68] text-[#F4F7F6] flex flex-col justify-between p-6 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <div className="flex items-center justify-between">
            <LogoMark variant="light" compact />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Fechar menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#3A8783] text-[#F4F7F6]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-2 my-auto">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-serif text-4xl font-normal py-2.5 border-b border-[#3A8783] text-[#F4F7F6] hover:text-[#68B8B0] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="space-y-4">
            <div className="flex flex-col gap-1 text-sm text-[#BFD3D2]">
              <a href={SITE_META.phoneHref} className="tabular-nums text-[#F4F7F6]">
                {SITE_META.phoneInternational}
              </a>
              <span>{SITE_META.addressShort}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onTalkToUs();
                }}
                className="flex-1 rounded-full bg-[#F4F7F6] py-3.5 text-sm font-medium text-[#1E6A68]"
              >
                Marcar avaliação
              </button>
              <PWAInstallButton variant="light" />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
