import React from 'react';

interface OfflineAlertProps {
  isOffline: boolean;
}

export const OfflineAlert: React.FC<OfflineAlertProps> = ({ isOffline }) => {
  if (!isOffline) return null;

  return (
    <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs">
      <strong>⚠️ Offline режим</strong><br/>
      Функции ограничены. Заявки сохраняются локально.
    </div>
  );
};