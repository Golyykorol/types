import React, { useState, useEffect } from 'react';

interface DiagnosticResult {
  name: string;
  status: 'success' | 'warning' | 'error';
  message: string;
  details?: string;
}

export const QuickDiagnostics: React.FC = () => {
  const [results, setResults] = useState<DiagnosticResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Показываем диагностику только в development режиме
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      // Показываем с задержкой, чтобы не мешать основной загрузке
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const runDiagnostics = async () => {
    setIsRunning(true);
    const diagnostics: DiagnosticResult[] = [];

    // 1. Проверка базовых API браузера
    try {
      diagnostics.push({
        name: 'Browser APIs',
        status: typeof window !== 'undefined' && typeof document !== 'undefined' ? 'success' : 'error',
        message: typeof window !== 'undefined' && typeof document !== 'undefined' 
          ? 'Все базовые API доступны' 
          : 'Отсутствуют базовые API браузера'
      });
    } catch (error) {
      diagnostics.push({
        name: 'Browser APIs',
        status: 'error',
        message: 'Ошибка при проверке API браузера',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // 2. Проверка localStorage
    try {
      localStorage.setItem('spb-electro-test', 'test');
      localStorage.removeItem('spb-electro-test');
      diagnostics.push({
        name: 'Local Storage',
        status: 'success',
        message: 'Локальное хранилище доступно'
      });
    } catch (error) {
      diagnostics.push({
        name: 'Local Storage',
        status: 'warning',
        message: 'Локальное хранилище недоступно',
        details: 'Возможны проблемы с сохранением настроек'
      });
    }

    // 3. Проверка сетевого соединения
    try {
      const isOnline = navigator.onLine;
      diagnostics.push({
        name: 'Network Connection',
        status: isOnline ? 'success' : 'warning',
        message: isOnline ? 'Соединение активно' : 'Нет сетевого соединения'
      });
    } catch (error) {
      diagnostics.push({
        name: 'Network Connection',
        status: 'error',
        message: 'Ошибка проверки соединения'
      });
    }

    // 4. Проверка переменных окружения
    try {
      const hasSupabaseUrl = !!(import.meta as any).env?.VITE_SUPABASE_URL;
      const hasSupabaseKey = !!(import.meta as any).env?.VITE_SUPABASE_ANON_KEY;
      
      if (hasSupabaseUrl && hasSupabaseKey) {
        diagnostics.push({
          name: 'Environment Variables',
          status: 'success',
          message: 'Переменные окружения настроены'
        });
      } else {
        diagnostics.push({
          name: 'Environment Variables',
          status: 'warning',
          message: 'Не все переменные окружения настроены',
          details: `VITE_SUPABASE_URL: ${hasSupabaseUrl ? '✓' : '✗'}, VITE_SUPABASE_ANON_KEY: ${hasSupabaseKey ? '✓' : '✗'}`
        });
      }
    } catch (error) {
      diagnostics.push({
        name: 'Environment Variables',
        status: 'error',
        message: 'Ошибка проверки переменных окружения'
      });
    }

    // 5. Проверка Supabase Client
    try {
      const { supabase, isOfflineModeEnabled } = await import('../utils/supabase/client');
      const isOffline = isOfflineModeEnabled();
      
      if (isOffline) {
        diagnostics.push({
          name: 'Supabase Client',
          status: 'warning',
          message: 'Работа в offline режиме',
          details: 'Настройте .env файл для полного функционала'
        });
      } else if (supabase) {
        diagnostics.push({
          name: 'Supabase Client',
          status: 'success',
          message: 'Supabase клиент инициализирован'
        });
      } else {
        diagnostics.push({
          name: 'Supabase Client',
          status: 'error',
          message: 'Supabase клиент не инициализирован'
        });
      }
    } catch (error) {
      diagnostics.push({
        name: 'Supabase Client',
        status: 'error',
        message: 'Ошибка инициализации Supabase клиента',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // 6. Проверка Edge Functions
    try {
      const { areEdgeFunctionsAvailable } = await import('../config/edge');
      const available = areEdgeFunctionsAvailable();
      diagnostics.push({
        name: 'Edge Functions',
        status: available ? 'success' : 'warning',
        message: available ? 'Edge Functions доступны' : 'Edge Functions недоступны (используется fallback)'
      });
    } catch (error) {
      diagnostics.push({
        name: 'Edge Functions',
        status: 'warning',
        message: 'Не удалось проверить Edge Functions',
        details: 'Приложение будет использовать локальные fallback данные'
      });
    }

    // 7. Проверка React Context
    try {
      const context = React.useContext(React.createContext(null));
      diagnostics.push({
        name: 'React Context',
        status: 'success',
        message: 'React Context API работает'
      });
    } catch (error) {
      diagnostics.push({
        name: 'React Context',
        status: 'error',
        message: 'Проблемы с React Context API'
      });
    }

    setResults(diagnostics);
    setIsRunning(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <div className="w-3 h-3 bg-green-500 rounded-full"></div>;
      case 'warning':
        return <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>;
      case 'error':
        return <div className="w-3 h-3 bg-red-500 rounded-full"></div>;
      default:
        return <div className="w-3 h-3 bg-gray-500 rounded-full"></div>;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-700 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-700 bg-yellow-50 border-yellow-200';
      case 'error': return 'text-red-700 bg-red-50 border-red-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  if (!isVisible || process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed top-4 left-4 z-50 max-w-sm">
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 text-sm">SPB ELECTRO Diagnostics</h3>
          <button
            onClick={() => setIsVisible(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <button
          onClick={runDiagnostics}
          disabled={isRunning}
          className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm mb-3"
        >
          {isRunning ? 'Проверка...' : 'Запустить диагностику'}
        </button>

        {results.length > 0 && (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {results.map((result, index) => (
              <div
                key={index}
                className={`p-2 border rounded-md ${getStatusColor(result.status)}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {getStatusIcon(result.status)}
                  <span className="font-medium text-xs">{result.name}</span>
                </div>
                <p className="text-xs opacity-90">{result.message}</p>
                {result.details && (
                  <p className="text-xs opacity-75 mt-1">{result.details}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {results.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex justify-center gap-4 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-gray-600">OK</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-gray-600">Warning</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-gray-600">Error</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuickDiagnostics;