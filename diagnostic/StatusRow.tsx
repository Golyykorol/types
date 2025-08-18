import React from 'react';
import { getStatusIcon, getStatusColor } from '../../utils/systemDiagnostics';

interface StatusRowProps {
  label: string;
  status: 'ok' | 'error' | 'checking';
  description?: string;
}

export const StatusRow: React.FC<StatusRowProps> = ({ label, status, description }) => {
  return (
    <div className="flex items-center justify-between">
      <span>{label}:</span>
      <span className={`flex items-center gap-1 ${getStatusColor(status)}`}>
        {getStatusIcon(status)}
        {description || (status === 'ok' ? 'OK' : status === 'error' ? 'Ошибка' : 'Проверка')}
      </span>
    </div>
  );
};