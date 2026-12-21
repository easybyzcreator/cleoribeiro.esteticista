import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-full bg-[#1E6A68] px-4 py-2 text-xs font-medium text-[#F4F7F6] border border-[#3A8783] shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#68B8B0]" />
      <span>Modo offline · Exibindo dados salvos</span>
    </div>
  );
};
