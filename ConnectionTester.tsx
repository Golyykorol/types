import React, { useState, useEffect } from 'react';
import { supabase, isOfflineModeEnabled } from '../utils/supabase/client';
import { healthCheck, debugEdgeConfig } from '../config/edge';
import { isDevelopment } from '../utils/env';

interface ConnectionStatus {
  supabase: 'checking' | 'ok' | 'error';
  database: 'checking' | 'ok' | 'error';
  edgeFunctions: 'checking' | 'ok' | 'error';
  details: string[];
}

export const ConnectionTester: React.FC = () => {
  const [status, setStatus] = useState<ConnectionStatus>({
    supabase: 'checking',
    database: 'checking',
    edgeFunctions: 'checking',
    details: []
  });

  const runTests = async () => {
    const details: string[] = [];
    details.push('🔍 Начинаем тестирование подключения...');
    
    setStatus(prev => ({ ...prev, details: [...details] }));

    // 1. Тест Supabase клиента
    const isOffline = isOfflineModeEnabled();
    if (isOffline) {
      details.push('❌ Supabase клиент в offline режиме');
      setStatus(prev => ({ ...prev, supabase: 'error', details: [...details] }));
    } else {
      details.push('✅ Supabase клиент инициализирован');
      setStatus(prev => ({ ...prev, supabase: 'ok', details: [...details] }));
    }

    // 2. Тест подключения к базе данных
    if (!isOffline) {
      try {
        const { error } = await supabase.from('requests').select('count', { count: 'exact', head: true });
        if (error) {
          details.push(`❌ База данных недоступна: ${error.message}`);
          setStatus(prev => ({ ...prev, database: 'error', details: [...details] }));
        } else {
          details.push('✅ База данных доступна');
          setStatus(prev => ({ ...prev, database: 'ok', details: [...details] }));
        }
      } catch (dbError: any) {
        details.push(`❌ Ошибка подключения к БД: ${dbError.message}`);
        setStatus(prev => ({ ...prev, database: 'error', details: [...details] }));
      }
    } else {
      details.push('⚠️ База данных пропущена (offline режим)');
      setStatus(prev => ({ ...prev, database: 'error', details: [...details] }));
    }

    // 3. Тест Edge Functions
    if (!isOffline) {
      try {
        const edgeHealth = await healthCheck();
        if (edgeHealth) {
          details.push('✅ Edge Functions работают');
          setStatus(prev => ({ ...prev, edgeFunctions: 'ok', details: [...details] }));
        } else {
          details.push('❌ Edge Functions недоступны');
          
          // Запускаем детальную диагностику
          const edgeResults = await debugEdgeConfig();
          edgeResults.forEach(result => {
            details.push(`  ${result.status === 'success' ? '✅' : '❌'} ${result.message}`);
          });
          
          setStatus(prev => ({ ...prev, edgeFunctions: 'error', details: [...details] }));
        }
      } catch (edgeError: any) {
        details.push(`❌ Edge Functions ошибка: ${edgeError.message}`);
        setStatus(prev => ({ ...prev, edgeFunctions: 'error', details: [...details] }));
      }
    } else {
      details.push('⚠️ Edge Functions пропущены (offline режим)');
      setStatus(prev => ({ ...prev, edgeFunctions: 'error', details: [...details] }));
    }

    details.push('🏁 Тестирование завершено');
    setStatus(prev => ({ ...prev, details: [...details] }));
  };

  useEffect(() => {
    runTests();
  }, []);

  const getStatusColor = (state: 'checking' | 'ok' | 'error') => {
    switch (state) {
      case 'ok': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'checking': return 'text-yellow-600';
    }
  };

  const getStatusIcon = (state: 'checking' | 'ok' | 'error') => {
    switch (state) {
      case 'ok': return '✅';
      case 'error': return '❌';
      case 'checking': return '🔄';
    }
  };

  if (!isDevelopment()) {
    return null;
  }

  return (
    <div className="fixed top-4 left-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">🧪 Тест подключения</h3>
        <button 
          onClick={runTests}
          className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
        >
          🔄 Повторить
        </button>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span>Supabase клиент:</span>
          <span className={`flex items-center gap-1 ${getStatusColor(status.supabase)}`}>
            {getStatusIcon(status.supabase)}
            {status.supabase === 'ok' ? 'OK' : status.supabase === 'error' ? 'Ошибка' : 'Проверка...'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span>База данных:</span>
          <span className={`flex items-center gap-1 ${getStatusColor(status.database)}`}>
            {getStatusIcon(status.database)}
            {status.database === 'ok' ? 'OK' : status.database === 'error' ? 'Ошибка' : 'Проверка...'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span>Edge Functions:</span>
          <span className={`flex items-center gap-1 ${getStatusColor(status.edgeFunctions)}`}>
            {getStatusIcon(status.edgeFunctions)}
            {status.edgeFunctions === 'ok' ? 'OK' : status.edgeFunctions === 'error' ? 'Ошибка' : 'Проверка...'}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-gray-200">
        <div className="text-xs text-gray-600 max-h-32 overflow-y-auto space-y-1">
          {status.details.map((detail, index) => (
            <div key={index} className="font-mono text-xs">
              {detail}
            </div>
          ))}
        </div>
      </div>

      {/* Показываем общий статус */}
      <div className="mt-2 p-2 rounded text-xs text-center">
        {status.supabase === 'ok' && status.database === 'ok' && status.edgeFunctions === 'ok' ? (
          <div className="bg-green-50 text-green-800 border border-green-200 rounded p-2">
            ✅ <strong>Все системы работают!</strong>
          </div>
        ) : status.supabase === 'ok' && status.database === 'ok' ? (
          <div className="bg-yellow-50 text-yellow-800 border border-yellow-200 rounded p-2">
            ⚠️ <strong>Частично работает</strong><br/>
            Supabase подключен, Edge Functions недоступны
          </div>
        ) : (
          <div className="bg-red-50 text-red-800 border border-red-200 rounded p-2">
            ❌ <strong>Проблемы с подключением</strong><br/>
            Проверьте переменные окружения
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionTester;