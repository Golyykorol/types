import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Server, ServerOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { 
  areEdgeFunctionsAvailable, 
  healthCheck, 
  getNetworkStatus,
  hasValidConfig 
} from '../config/edge';

interface ConnectionStatusProps {
  showDetails?: boolean;
  className?: string;
}

export function ConnectionStatus({ showDetails = false, className = '' }: ConnectionStatusProps) {
  const [status, setStatus] = useState({
    hasInternet: navigator.onLine,
    hasValidConfig: false,
    apiConnected: false,
    lastCheck: Date.now()
  });

  const [expanded, setExpanded] = useState(showDetails);

  const checkConnection = async () => {
    try {
      const networkStatus = getNetworkStatus();
      const apiHealthy = await healthCheck();
      
      setStatus({
        hasInternet: navigator.onLine,
        hasValidConfig,
        apiConnected: apiHealthy,
        lastCheck: Date.now()
      });
    } catch (error) {
      console.warn('Connection status check failed:', error);
      setStatus(prev => ({
        ...prev,
        apiConnected: false,
        lastCheck: Date.now()
      }));
    }
  };

  useEffect(() => {
    // Проверяем статус при загрузке
    checkConnection();

    // Настраиваем автоматическую проверку
    const interval = setInterval(checkConnection, 30000); // Каждые 30 секунд

    // Слушаем изменения сети
    const handleOnline = () => {
      setStatus(prev => ({ ...prev, hasInternet: true }));
      setTimeout(checkConnection, 1000);
    };

    const handleOffline = () => {
      setStatus(prev => ({ 
        ...prev, 
        hasInternet: false, 
        apiConnected: false 
      }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getOverallStatus = () => {
    if (!status.hasInternet) return 'offline';
    if (!status.hasValidConfig) return 'no-config';
    if (status.apiConnected) return 'online';
    return 'local';
  };

  const overallStatus = getOverallStatus();

  const statusConfig = {
    online: {
      icon: CheckCircle2,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      title: 'Онлайн',
      description: 'Все сервисы работают'
    },
    local: {
      icon: Wifi,
      color: 'text-blue-500', 
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      title: 'Локальный режим',
      description: 'Сайт работает в автономном режиме'
    },
    'no-config': {
      icon: AlertCircle,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-50', 
      borderColor: 'border-yellow-200',
      title: 'Не настроен',
      description: 'Сервер не настроен'
    },
    offline: {
      icon: WifiOff,
      color: 'text-gray-500',
      bgColor: 'bg-gray-50',
      borderColor: 'border-gray-200', 
      title: 'Офлайн',
      description: 'Нет интернет соединения'
    }
  };

  const config = statusConfig[overallStatus];
  const IconComponent = config.icon;

  if (!showDetails && !expanded) {
    return (
      <div 
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border cursor-pointer transition-colors ${config.bgColor} ${config.borderColor} ${className}`}
        onClick={() => setExpanded(true)}
      >
        <IconComponent className={`h-4 w-4 ${config.color}`} />
        <span className={`text-sm font-medium ${config.color}`}>
          {config.title}
        </span>
      </div>
    );
  }

  return (
    <div className={`${config.bgColor} border ${config.borderColor} rounded-lg p-4 ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-white border ${config.borderColor}`}>
            <IconComponent className={`h-5 w-5 ${config.color}`} />
          </div>
          <div>
            <h3 className={`font-semibold ${config.color}`}>{config.title}</h3>
            <p className="text-sm text-gray-600">{config.description}</p>
          </div>
        </div>
        
        {expanded && (
          <button
            onClick={() => setExpanded(false)}
            className="text-gray-400 hover:text-gray-600 text-sm"
          >
            ✕
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2">
              {status.hasInternet ? (
                <Wifi className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
              <span className="text-sm">
                Интернет: {status.hasInternet ? 'Есть' : 'Нет'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {status.hasValidConfig ? (
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-yellow-500" />
              )}
              <span className="text-sm">
                Настройки: {status.hasValidConfig ? 'Готовы' : 'Не настроены'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {status.apiConnected ? (
                <Server className="h-4 w-4 text-green-500" />
              ) : (
                <ServerOff className="h-4 w-4 text-gray-500" />
              )}
              <span className="text-sm">
                API: {status.apiConnected ? 'Подключен' : 'Недоступен'}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Последняя проверка: {new Date(status.lastCheck).toLocaleTimeString('ru-RU')}</span>
              <button
                onClick={checkConnection}
                className="text-blue-500 hover:text-blue-700 underline"
              >
                Проверить снова
              </button>
            </div>
          </div>

          {overallStatus === 'local' && (
            <div className="p-3 bg-blue-100 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Сайт работает в автономном режиме.</strong><br />
                Все основные функции доступны. Формы заявок сохраняются локально 
                и будут отправлены при подключении к серверу.
              </p>
            </div>
          )}

          {overallStatus === 'no-config' && (
            <div className="p-3 bg-yellow-100 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Сервер не настроен.</strong><br />
                Для полноценной работы необходимо настроить подключение к Supabase.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ConnectionStatus;