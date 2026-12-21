import React, {useState} from 'react';
import {Download, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'light',
  className = '',
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const baseClass =
    variant === 'light'
      ? 'border border-[#3A8783] text-[#DDE9E8] hover:bg-[#F4F7F6] hover:text-[#1E6A68]'
      : 'border border-[#CFDCDC] text-[#1E6A68] hover:bg-[#1E6A68] hover:text-[#F4F7F6]';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${baseClass} ${className}`}
      >
        <Download className="h-3.5 w-3.5" />
        Instalar app
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${baseClass} ${className}`}
        >
          <Download className="h-3.5 w-3.5" />
          Adicionar à tela inicial
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#154E4C]/65 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="relative w-full max-w-sm rounded-2xl bg-[#F4F7F6] p-6 text-[#1E6A68] border border-[#CFDCDC] shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Fechar instruções"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#E8EFEE]"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 className="font-serif text-2xl font-medium">Salvar no seu celular</h3>
              <ol className="mt-4 space-y-2 text-sm text-[#275E5C] leading-relaxed">
                <li>1. Toque no ícone <strong>Compartilhar</strong> na barra do Safari.</li>
                <li>2. Escolha <strong>Adicionar à Tela de Início</strong>.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-full bg-[#1E6A68] py-2.5 text-xs font-medium text-[#F4F7F6] hover:bg-[#2D9B93] transition-colors cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
