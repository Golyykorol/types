import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  Wifi, 
  WifiOff,
  Database,
  Server,
  Settings,
  Info
} from 'lucide-react';
import { 
  runConnectionDiagnostics, 
  logDiagnosticsToConsole,
  type ConnectionDiagnostics,
  type DiagnosticResult 
} from '../utils/connectionDiagnostics';

interface ConnectionDiagnosticsProps {
  autoRun?: boolean;
  showDetails?: boolean;
  className?: string;
}

export function ConnectionDiagnosticsComponent({ 
  autoRun = false, 
  showDetails = true,
  className = '' 
}: ConnectionDiagnosticsProps) {
  const [diagnostics, setDiagnostics] = useState<ConnectionDiagnostics | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showFullDetails, setShowFullDetails] = useState(false);

  const runDiagnostics = async () => {
    setIsRunning(true);
    try {
      console.log('🔍 Запуск диагностики подключения...');
      const results = await runConnectionDiagnostics();
      setDiagnostics(results);
      
      // Выводим результаты в консоль для отладки
      logDiagnosticsToConsole(results);
      
      console.log('✅ Диагностика завершена');
    } catch (error) {
      console.error('❌ Ошибка диагностики:', error);
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    if (autoRun) {
      runDiagnostics();
    }
  }, [autoRun]);

  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
    }
  };

  const getComponentIcon = (component: string) => {
    switch (component) {
      case 'Environment Variables':
        return <Settings className="h-4 w-4" />;
      case 'Supabase Client':
        return <Database className="h-4 w-4" />;
      case 'Database Connection':
        return <Database className="h-4 w-4" />;
      case 'Edge Functions':
        return <Server className="h-4 w-4" />;
      case 'Calculator RPC':
        return <Settings className="h-4 w-4" />;
      case 'Database Tables':
        return <Database className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getOverallIcon = () => {
    if (!diagnostics) return <Wifi className="h-6 w-6 text-gray-400" />;
    
    switch (diagnostics.overall) {
      case 'online':
        return <CheckCircle2 className="h-6 w-6 text-green-500" />;
      case 'partial':
        return <AlertTriangle className="h-6 w-6 text-yellow-500" />;
      case 'offline':
        return <WifiOff className="h-6 w-6 text-red-500" />;
    }
  };

  const getOverallColor = () => {
    if (!diagnostics) return 'border-gray-200 bg-gray-50';
    
    switch (diagnostics.overall) {
      case 'online':
        return 'border-green-200 bg-green-50';
      case 'partial':
        return 'border-yellow-200 bg-yellow-50';
      case 'offline':
        return 'border-red-200 bg-red-50';
    }
  };

  return (
    <div className={`rounded-lg border p-6 ${getOverallColor()} ${className}`}>
      {/* Заголовок */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {getOverallIcon()}
          <div>
            <h3 className="text-lg font-semibold">Диагностика подключения</h3>
            {diagnostics && (
              <p className="text-sm text-gray-600">{diagnostics.summary}</p>
            )}
          </div>
        </div>
        
        <button
          onClick={runDiagnostics}
          disabled={isRunning}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${isRunning ? 'animate-spin' : ''}`} />
          {isRunning ? 'Проверка...' : 'Проверить'}
        </button>
      </div>

      {/* Рекомендации */}
      {diagnostics && diagnostics.recommendations.length > 0 && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">💡 Рекомендации:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            {diagnostics.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Результаты диагностики */}
      {diagnostics && showDetails && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Результаты проверки:</h4>
            <button
              onClick={() => setShowFullDetails(!showFullDetails)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {showFullDetails ? 'Скрыть детали' : 'Показать детали'}
            </button>
          </div>
          
          <div className="grid gap-3">
            {diagnostics.results.map((result, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 bg-white border rounded-lg"
              >
                <div className="flex items-center gap-2 mt-0.5">
                  {getComponentIcon(result.component)}
                  {getStatusIcon(result.status)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h5 className="font-medium text-sm">{result.component}</h5>
                    <span className="text-xs text-gray-500">
                      {new Date(result.timestamp).toLocaleTimeString('ru-RU')}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mt-1">{result.message}</p>
                  
                  {showFullDetails && result.details && (
                    <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                      <pre className="whitespace-pre-wrap text-gray-700">
                        {JSON.stringify(result.details, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Сообщение о том, что диагностика не запущена */}
      {!diagnostics && !isRunning && (
        <div className="text-center py-8 text-gray-500">
          <Wifi className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Нажмите "Проверить" для запуска диагностики подключения</p>
        </div>
      )}

      {/* Индикатор загрузки */}
      {isRunning && (
        <div className="text-center py-8">
          <RefreshCw className="h-8 w-8 mx-auto mb-3 text-blue-500 animate-spin" />
          <p className="text-gray-600">Выполняется диагностика подключения...</p>
          <p className="text-sm text-gray-500 mt-1">Проверяем Supabase, Edge Functions и конфигурацию</p>
        </div>
      )}
    </div>
  );
}

export default ConnectionDiagnosticsComponent;
