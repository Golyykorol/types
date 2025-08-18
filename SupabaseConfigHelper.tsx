import React, { useState, useEffect } from 'react';
import { isOfflineModeEnabled, getSupabaseConfig } from '../utils/supabase/client';
import { checkSupabaseConfig, isDevelopment } from '../utils/env';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface ConfigStatus {
  hasUrl: boolean;
  hasKey: boolean;
  isValidUrl: boolean;
  errors: string[];
  isOffline: boolean;
  hasValidInfoData: boolean;
  supabaseConfig: any;
}

export const SupabaseConfigHelper: React.FC = () => {
  const [configStatus, setConfigStatus] = useState<ConfigStatus>({
    hasUrl: false,
    hasKey: false,
    isValidUrl: false,
    errors: [],
    isOffline: true,
    hasValidInfoData: false,
    supabaseConfig: null
  });

  const [showHelper, setShowHelper] = useState(false);

  useEffect(() => {
    // Показываем помощник только в development режиме
    if (!isDevelopment()) return;

    const isOffline = isOfflineModeEnabled();
    const config = checkSupabaseConfig();
    const supabaseConfig = getSupabaseConfig();
    
    // Проверяем наличие валидных данных в info.tsx
    const hasValidInfoData = projectId && 
                            projectId !== 'your-project-id' && 
                            projectId.length > 10 && 
                            publicAnonKey && 
                            publicAnonKey.startsWith('eyJ') &&
                            publicAnonKey.length > 50;

    const status: ConfigStatus = {
      hasUrl: Boolean(config.url),
      hasKey: config.hasKey,
      isValidUrl: config.isValid,
      errors: config.errors,
      isOffline,
      hasValidInfoData,
      supabaseConfig
    };

    setConfigStatus(status);

    // Показываем помощник если есть проблемы или для информации
    if (isOffline) {
      // Показываем с задержкой чтобы не мешать основной загрузке
      setTimeout(() => {
        setShowHelper(true);
      }, 3000);
    } else if (hasValidInfoData) {
      // Если данные валидны но все равно offline - показываем как информацию
      setTimeout(() => {
        setShowHelper(true);
      }, 5000);
    }
  }, []);

  if (!showHelper || !isDevelopment()) {
    return null;
  }

  const createEnvFile = () => {
    const envContent = `# SPB ELECTRO - Supabase Configuration
# Данные автоматически получены из utils/supabase/info.tsx
# Создайте этот файл чтобы перевести данные в переменные окружения

VITE_SUPABASE_URL=https://${projectId}.supabase.co
VITE_SUPABASE_ANON_KEY=${publicAnonKey}

# Дополнительные переменные для полного функционала (опционально)
SUPABASE_SERVICE_ROLE_KEY=ваш-service-role-ключ
RESEND_API_KEY=ваш-resend-api-ключ

# После создания файла перезапустите приложение командой:
# npm run dev`;

    // Создаем blob и скачиваем файл
    const blob = new Blob([envContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = '.env';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        alert(`✅ ${label} скопирован в буфер обмена!`);
      }).catch(() => {
        // Fallback для старых браузеров
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert(`✅ ${label} скопирован в буфер обмена!`);
      });
    }
  };

  const refreshPage = () => {
    window.location.reload();
  };

  const testConnection = async () => {
    try {
      const { data, error } = await import('../utils/supabase/client').then(m => m.supabase.from('requests').select('count', { count: 'exact', head: true }));
      if (!error) {
        alert('✅ Прямое подключение к Supabase работает!');
      } else {
        alert('❌ Ошибка подключения: ' + error.message);
      }
    } catch (e) {
      alert('❌ Критическая ошибка: ' + e.message);
    }
  };

  // Проверяем валидность данных в info.tsx
  const infoDataValid = projectId && 
                       projectId !== 'your-project-id' && 
                       projectId.length > 10 && 
                       publicAnonKey && 
                       publicAnonKey.startsWith('eyJ') &&
                       publicAnonKey.length > 50;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-lg bg-white border border-orange-200 rounded-lg shadow-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${configStatus.isOffline ? 'bg-orange-500' : 'bg-green-500'}`}>
            {configStatus.isOffline ? (
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <h3 className="font-semibold text-gray-900">
            {configStatus.isOffline ? 'Supabase Offline' : 'Supabase Диагностика'}
          </h3>
        </div>
        <button
          onClick={() => setShowHelper(false)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-3">
        {/* Статус offline */}
        {configStatus.isOffline && (
          <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span className="text-sm font-medium text-orange-800">🔌 Offline режим</span>
            </div>
            <p className="text-xs text-orange-700">
              Приложение работает с ограниченным функционалом. Администрирование, отправка заявок и сохранение данных недоступны.
            </p>
          </div>
        )}

        {/* Отображение данных из info.tsx */}
        {infoDataValid ? (
          <div className={`p-3 rounded-lg border ${configStatus.isOffline ? 'bg-blue-50 border-blue-200' : 'bg-green-50 border-green-200'}`}>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${configStatus.isOffline ? 'bg-blue-500' : 'bg-green-500'}`}></div>
              <span className={`text-sm font-medium ${configStatus.isOffline ? 'text-blue-800' : 'text-green-800'}`}>
                {configStatus.isOffline ? '📋 Реальные данные найдены' : '✅ Подключение активно'}
              </span>
            </div>
            <p className={`text-xs mb-3 ${configStatus.isOffline ? 'text-blue-700' : 'text-green-700'}`}>
              {configStatus.isOffline 
                ? 'Supabase данные найдены в info.tsx, но подключение недоступно. Возможно сервер временно недоступен.'
                : 'Supabase успешно подключен и работает корректно.'
              }
            </p>
            
            <div className="space-y-2 text-xs">
              <div className="bg-white border rounded p-2">
                <div className="text-gray-600 mb-1">🌍 Project ID:</div>
                <div className="flex items-center gap-2">
                  <code className="font-mono text-blue-800 flex-1">{projectId}</code>
                  <button
                    onClick={() => copyToClipboard(projectId, 'Project ID')}
                    className="bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded transition-colors"
                    title="Скопировать"
                  >
                    📋
                  </button>
                </div>
              </div>
              
              <div className="bg-white border rounded p-2">
                <div className="text-gray-600 mb-1">🔐 URL:</div>
                <div className="flex items-center gap-2">
                  <code className="font-mono text-blue-800 flex-1 break-all">
                    https://{projectId}.supabase.co
                  </code>
                  <button
                    onClick={() => copyToClipboard(`https://${projectId}.supabase.co`, 'URL')}
                    className="bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded transition-colors"
                    title="Скопировать URL"
                  >
                    📋
                  </button>
                </div>
              </div>
              
              <div className="bg-white border rounded p-2">
                <div className="text-gray-600 mb-1">🗝️ Anon Key:</div>
                <div className="flex items-center gap-2">
                  <code className="font-mono text-blue-800 flex-1 break-all">
                    {publicAnonKey.substring(0, 30)}...
                  </code>
                  <button
                    onClick={() => copyToClipboard(publicAnonKey, 'Anon Key')}
                    className="bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded transition-colors"
                    title="Скопировать ключ"
                  >
                    📋
                  </button>
                </div>
              </div>
            </div>
            
            {/* Статус и источник данных */}
            {configStatus.supabaseConfig && (
              <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                <strong>📊 Статус:</strong> {configStatus.supabaseConfig.source || 'info.tsx'} | 
                Offline: {configStatus.isOffline ? 'Да' : 'Нет'}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm font-medium text-red-800">❌ Данные не найдены</span>
            </div>
            <p className="text-xs text-red-700 mb-2">
              В utils/supabase/info.tsx нет валидных данных Supabase
            </p>
            <div className="text-xs text-red-600">
              <p>Текущие значения:</p>
              <ul className="ml-4 mt-1">
                <li>• Project ID: {projectId || 'не задан'}</li>
                <li>• Key: {publicAnonKey ? `${publicAnonKey.substring(0, 10)}...` : 'не задан'}</li>
              </ul>
            </div>
          </div>
        )}

        {/* Ошибки конфигурации */}
        {configStatus.errors.length > 0 && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded">
            <strong>⚠️ Проблемы конфигурации:</strong>
            <ul className="mt-1 space-y-1">
              {configStatus.errors.map((error, index) => (
                <li key={index}>• {error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Действия */}
        <div className="border-t pt-3 space-y-2">
          {configStatus.isOffline ? (
            <div className="space-y-2">
              <button
                onClick={refreshPage}
                className="w-full bg-orange-600 text-white text-xs py-2 px-3 rounded hover:bg-orange-700 transition-colors"
              >
                🔄 Перезагрузить страницу
              </button>
              
              <button
                onClick={testConnection}
                className="w-full bg-blue-600 text-white text-xs py-2 px-3 rounded hover:bg-blue-700 transition-colors"
              >
                🧪 Тест подключения
              </button>
              
              {infoDataValid && (
                <button
                  onClick={createEnvFile}
                  className="w-full bg-blue-600 text-white text-xs py-2 px-3 rounded hover:bg-blue-700 transition-colors"
                >
                  📥 Скачать .env файл
                </button>
              )}
            </div>
          ) : (
            <div className="bg-green-100 border border-green-200 rounded p-2 text-xs text-green-800">
              ✅ Все работает корректно! Этот помощник можно закрыть.
            </div>
          )}
          
          <div className="text-xs text-gray-500 space-y-1">
            <div className="bg-gray-50 border rounded p-2">
              <p className="font-medium mb-1">💡 Возможные решения:</p>
              <ul className="space-y-1 text-xs">
                <li>• Если данные валидны - попробуйте перезагрузить страницу</li>
                <li>• Проверьте интернет соединение</li>
                <li>• Убедитесь что сервер Supabase доступен</li>
                {infoDataValid && <li>• Скачайте .env файл для стабильной работы</li>}
              </ul>
            </div>
          </div>
        </div>
        
        <div className="text-xs text-gray-400 border-t pt-2 text-center">
          🛠️ Development режим • SPB ELECTRO
        </div>
      </div>
    </div>
  );
};

export default SupabaseConfigHelper;