import React, {useEffect, useId} from 'react';
import {X} from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: 'md' | 'lg' | 'xl';
  zIndexClass?: string;
  closeButtonClassName?: string;
  children: React.ReactNode;
}

const SIZE_MAP = {
  md: 'max-w-xl',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

// Track stacked open modals so Escape only closes the topmost modal.
const openModalStack: string[] = [];

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  size = 'lg',
  zIndexClass = 'z-50',
  closeButtonClassName,
  children,
}) => {
  const modalId = useId();

  useEffect(() => {
    if (!open) return;
    openModalStack.push(modalId);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openModalStack[openModalStack.length - 1] === modalId) {
        onClose();
      }
    };
    const isFirstModal = openModalStack.length === 1;
    const previousOverflow = document.body.style.overflow;
    if (isFirstModal) {
      document.body.style.overflow = 'hidden';
    }
    window.addEventListener('keydown', handleKey);
    return () => {
      const idx = openModalStack.lastIndexOf(modalId);
      if (idx !== -1) openModalStack.splice(idx, 1);
      if (openModalStack.length === 0) {
        document.body.style.overflow = previousOverflow;
      }
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose, modalId]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center bg-[#154E4C]/65 backdrop-blur-sm p-2.5 sm:p-6`}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Detalhes'}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className={`relative w-full ${SIZE_MAP[size]} max-h-[92vh] overflow-y-auto rounded-[20px] sm:rounded-[24px] bg-[#F4F7F6] text-[#1E6A68] shadow-2xl border border-[#CFDCDC]`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela"
          className={
            closeButtonClassName ||
            'absolute right-3 top-3 sm:right-4 sm:top-4 z-10 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#F4F7F6]/90 text-[#1E6A68] border border-[#CFDCDC] hover:bg-[#1E6A68] hover:text-[#F4F7F6] transition-colors cursor-pointer'
          }
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
};
