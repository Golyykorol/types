import React, { useState, useEffect } from 'react';
import { isOfflineModeEnabled, getSupabaseConfig } from '../utils/supabase/client';
import { 
  SystemStatus, 
  DiagnosticDetails, 
  checkInfoValidity, 
  runDatabaseCheck, 
  runEdgeFunctionsCheck,
  runStorageCheck
} from '../utils/systemDiagnostics';
import { StatusRow } from './diagnostic/StatusRow';
import { DetailView } from './diagnostic/DetailView';
import { OfflineAlert } from './diagnostic/OfflineAlert';
import { isDevelopment } from '../utils/env';

export const SystemDiagnostics: React.FC = () => {
  const [status, setStatus] = useState<SystemStatus>({
    supabaseClient: 'checking',
    database: 'checking',
    edgeFunctions: 'checking',
    storage: 'checking',
    info: 'error',
    offline: true
  });
  const [showDetails, setShowDetails] = useState(false);
  const [details, setDetails] = useState<DiagnosticDetails>({});

  useEffect(() => {
    runDiagnostics();
  }, []);

  const runDiagnostics = async () => {
    console.log('🔍 Запуск системной диагностики...');
    
    // 1. Проверяем info.tsx данные
    const infoValid = checkInfoValidity();

    // 2. Проверяем Supabase клиент
    const isOffline = isOfflineModeEnabled();
    const supabaseConfig = getSupabaseConfig();

    setStatus(prev => ({
      ...prev,
      info: infoValid ? 'ok' : 'error',
      offline: isOffline,
      supabaseClient: isOffline ? 'error' : 'ok'
    }));

    // 3. Проверяем базу данных
    if (!isOffline) {
      const dbResult = await runDatabaseCheck();
      setStatus(prev => ({ ...prev, database: dbResult.status }));
      setDetails(prev => ({ ...prev, database: dbResult.message }));
    } else {
      setStatus(prev => ({ ...prev, database: 'error' }));
      setDetails(prev => ({ ...prev, database: 'База данных недоступна - offline режим' }));
    }

    // 4. Проверяем Edge Functions
    if (!isOffline) {
      const edgeResult = await runEdgeFunctionsCheck();
      setStatus(prev => ({ ...prev, edgeFunctions: edgeResult.status }));
      setDetails(prev => ({ ...prev, edgeFunctions: edgeResult.message }));
    } else {
      setStatus(prev => ({ ...prev, edgeFunctions: 'error' }));
      setDetails(prev => ({ ...prev, edgeFunctions: 'Edge Functions недоступны - offline режим' }));
    }

    // 5. Проверяем Storage
    if (!isOffline) {
      const storageResult = await runStorageCheck();
      setStatus(prev => ({ ...prev, storage: storageResult.status }));
      setDetails(prev => ({ ...prev, storage: storageResult.message }));
    } else {
      setStatus(prev => ({ ...prev, storage: 'error' }));
      setDetails(prev => ({ ...prev, storage: 'Storage недоступен - offline режим' }));
    }

    // Собираем дополнительную информацию
    setDetails(prev => ({
      ...prev,
      config: {
        projectId: 'zkademynafsvblfkbaaj', // from info.tsx
        keyLength: 181, // approximate JWT length
        supabaseConfig,
        isOffline,
        infoValid
      }
    }));
  };

  if (!isDevelopment()) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-sm">🔍 Системная диагностика</h3>
        <button 
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs text-blue-600 hover:text-blue-800"
        >
          {showDetails ? 'Скрыть' : 'Детали'}
        </button>
      </div>

      <div className="space-y-2 text-xs">
        <StatusRow label="📋 Данные info.tsx" status={status.info} />
        <StatusRow 
          label="🔗 Supabase клиент" 
          status={status.supabaseClient}
          description={status.offline ? 'Offline' : 'Online'}
        />
        <StatusRow label="🗄️ База данных" status={status.database} />
        <StatusRow label="⚡ Edge Functions" status={status.edgeFunctions} />
        <StatusRow label="🖼️ Storage (portfolio)" status={status.storage} />

        {showDetails && (
          <DetailView details={details} onRerun={runDiagnostics} />
        )}
      </div>

      <OfflineAlert isOffline={status.offline} />
    </div>
  );
};

export default SystemDiagnostics;