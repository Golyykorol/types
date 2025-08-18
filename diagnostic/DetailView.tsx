import React from 'react';
import type { DiagnosticDetails } from '../../utils/systemDiagnostics';

interface DetailViewProps {
  details: DiagnosticDetails;
  onRerun: () => void;
}

export const DetailView: React.FC<DetailViewProps> = ({ details, onRerun }) => {
  return (
    <div className="mt-4 pt-2 border-t border-gray-200 space-y-2">
      <div>
        <strong>Project ID:</strong> {details.config?.projectId?.substring(0, 8)}...
      </div>
      <div>
        <strong>Key:</strong> {details.config ? `${details.config.projectId?.substring(0, 10)}...` : 'Нет'}
      </div>
      
      {details.database && (
        <div>
          <strong>БД:</strong> {details.database}
        </div>
      )}
      
      {details.edgeFunctions && (
        <div>
          <strong>Edge:</strong> {details.edgeFunctions}
        </div>
      )}

      <div className="pt-2">
        <button 
          onClick={onRerun}
          className="w-full bg-blue-600 text-white py-1 px-2 rounded text-xs hover:bg-blue-700"
        >
          🔄 Перезапустить тест
        </button>
      </div>
    </div>
  );
};