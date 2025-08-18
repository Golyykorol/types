import React from 'react';
import { Loader2, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { cn } from '../utils/cn';
import { isMobileDevice, getMobileNetworkInfo } from '../utils/mobileCompatibility';

interface MobileLoadingProps {
  isLoading: boolean;
  error?: string | null;
  retry?: () => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'card' | 'overlay' | 'inline';
}

export const MobileLoading: React.FC<MobileLoadingProps> = ({
  isLoading,
  error,
  retry,
  className,
  size = 'md',
  variant = 'card'
}) => {
  const isMobile = isMobileDevice();
  const networkInfo = getMobileNetworkInfo();
  
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  if (!isLoading && !error) return null;

  const LoadingContent = () => (
    <div className="flex flex-col items-center justify-center space-y-4">
      {isLoading && (
        <>
          <Loader2 className={cn("animate-spin text-blue-500", sizeClasses[size])} />
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700">
              {isMobile ? 'Загрузка...' : 'Загружаем данные...'}
            </p>
            {isMobile && networkInfo.effectiveType === '2g' && (
              <p className="text-xs text-gray-500 mt-1">
                Медленное соединение, ждите...
              </p>
            )}
          </div>
        </>
      )}
      
      {error && (
        <>
          <WifiOff className={cn("text-red-500", sizeClasses[size])} />
          <div className="text-center space-y-2">
            <p className="text-sm font-medium text-red-700">
              {isMobile ? 'Ошибка загрузки' : 'Ошибка подключения'}
            </p>
            <p className="text-xs text-gray-500 max-w-sm">
              {error}
            </p>
            {retry && (
              <Button
                onClick={retry}
                variant="outline"
                size="sm"
                className={cn(
                  "mt-3",
                  isMobile && "min-h-[44px] px-6 text-base"
                )}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Повторить
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );

  if (variant === 'overlay') {
    return (
      <div className={cn(
        "absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50",
        className
      )}>
        <LoadingContent />
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={cn("flex items-center justify-center py-4", className)}>
        <LoadingContent />
      </div>
    );
  }

  return (
    <Card className={cn(
      "shadow-md",
      isMobile && "border-2 rounded-lg",
      className
    )}>
      <CardContent className="p-6">
        <LoadingContent />
      </CardContent>
    </Card>
  );
};

// Skeleton для мобильных карточек
export const MobileSkeleton: React.FC<{ 
  lines?: number; 
  className?: string;
  animated?: boolean;
}> = ({ 
  lines = 3, 
  className,
  animated = true 
}) => {
  const isMobile = isMobileDevice();
  
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-4 bg-gray-200 rounded",
            animated && "animate-pulse",
            isMobile && "h-5", // Выше для мобильных
            i === 0 && "w-3/4",
            i === 1 && "w-full",
            i === 2 && "w-1/2"
          )}
        />
      ))}
    </div>
  );
};

// Мобильный индикатор сети
export const MobileNetworkIndicator: React.FC<{ className?: string }> = ({ className }) => {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const networkInfo = getMobileNetworkInfo();
  const isMobile = isMobileDevice();

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isMobile) return null;

  return (
    <div className={cn(
      "flex items-center gap-2 text-xs",
      isOnline ? "text-green-600" : "text-red-600",
      className
    )}>
      {isOnline ? (
        <Wifi className="h-3 w-3" />
      ) : (
        <WifiOff className="h-3 w-3" />
      )}
      <span>
        {isOnline 
          ? `${networkInfo.effectiveType?.toUpperCase() || 'Онлайн'}`
          : 'Офлайн'
        }
      </span>
      {networkInfo.saveData && (
        <span className="text-orange-500">(Экономия)</span>
      )}
    </div>
  );
};

// Прогресс-бар для мобильных
export const MobileProgressBar: React.FC<{
  progress: number;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ progress, label, className, size = 'md' }) => {
  const isMobile = isMobileDevice();
  
  const heightClasses = {
    sm: 'h-1',
    md: isMobile ? 'h-3' : 'h-2',
    lg: isMobile ? 'h-4' : 'h-3'
  };

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600">{label}</span>
          <span className="text-gray-500">{Math.round(progress)}%</span>
        </div>
      )}
      <div className={cn(
        "w-full bg-gray-200 rounded-full overflow-hidden",
        heightClasses[size]
      )}>
        <div
          className="bg-blue-500 transition-all duration-300 ease-out rounded-full h-full"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  );
};

// Мобильный спиннер с сообщением
export const MobileSpinner: React.FC<{
  message?: string;
  submessage?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ message, submessage, size = 'md', className }) => {
  const isMobile = isMobileDevice();
  const networkInfo = getMobileNetworkInfo();
  
  const spinnerSizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  return (
    <div className={cn(
      "flex flex-col items-center justify-center space-y-3",
      isMobile && "py-6",
      className
    )}>
      <Loader2 className={cn(
        "animate-spin text-blue-500",
        spinnerSizes[size]
      )} />
      
      {message && (
        <p className={cn(
          "text-center font-medium",
          isMobile ? "text-base" : "text-sm",
          "text-gray-700"
        )}>
          {message}
        </p>
      )}
      
      {submessage && (
        <p className="text-xs text-gray-500 text-center max-w-xs">
          {submessage}
        </p>
      )}
      
      {isMobile && networkInfo.effectiveType === '2g' && (
        <p className="text-xs text-orange-500 text-center">
          Медленное соединение, ждите...
        </p>
      )}
    </div>
  );
};

// Пустое состояние для мобильных
export const MobileEmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}> = ({ icon, title, description, action, className }) => {
  const isMobile = isMobileDevice();

  return (
    <div className={cn(
      "flex flex-col items-center justify-center text-center space-y-4",
      isMobile ? "py-12 px-6" : "py-8 px-4",
      className
    )}>
      {icon && (
        <div className="text-gray-400">
          {icon}
        </div>
      )}
      
      <div className="space-y-2">
        <h3 className={cn(
          "font-semibold text-gray-700",
          isMobile ? "text-lg" : "text-base"
        )}>
          {title}
        </h3>
        
        {description && (
          <p className={cn(
            "text-gray-500 max-w-sm",
            isMobile ? "text-base leading-relaxed" : "text-sm"
          )}>
            {description}
          </p>
        )}
      </div>
      
      {action && (
        <Button
          onClick={action.onClick}
          variant="outline"
          className={cn(
            "mt-4",
            isMobile && "min-h-[44px] px-6 text-base"
          )}
        >
          {action.label}
        </Button>
      )}
    </div>
  );
};

export default {
  MobileLoading,
  MobileSkeleton,
  MobileNetworkIndicator,
  MobileProgressBar,
  MobileSpinner,
  MobileEmptyState
};

