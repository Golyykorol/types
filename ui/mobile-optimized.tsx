// ===============================================
// SPB ELECTRO - Mobile-Optimized UI Components
// ===============================================

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Input } from './input';
import { Label } from './label';
import { Slider } from './slider';
import { cn } from '../../utils/cn';
import { isMobileDevice } from '../../utils/mobileCompatibility';

// Мобильная карточка с улучшенным touch-интерфейсом
export const MobileCard = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<typeof Card>
>(({ className, ...props }, ref) => {
  const isMobile = isMobileDevice();
  
  return (
    <Card
      ref={ref}
      className={cn(
        // Базовые стили
        className,
        // Мобильные оптимизации
        isMobile && [
          "touch-manipulation", // Улучшает touch responsiveness
          "select-none", // Отключает выделение текста при touch
          "rounded-lg", // Более крупные радиусы для мобильных
          "shadow-lg", // Более заметные тени
          "border-2", // Более толстые границы
          "active:scale-[0.98]", // Subtle press animation
          "transition-transform duration-150" // Smooth transitions
        ]
      )}
      {...props}
    />
  );
});
MobileCard.displayName = "MobileCard";

// Мобильная кнопка с улучшенным touch-target
export const MobileButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>(({ className, size, ...props }, ref) => {
  const isMobile = isMobileDevice();
  
  return (
    <Button
      ref={ref}
      size={isMobile ? "lg" : size} // Увеличиваем размер для мобильных
      className={cn(
        className,
        isMobile && [
          "min-h-[48px]", // Apple/Google рекомендуют минимум 44-48px для touch targets
          "min-w-[48px]",
          "text-lg", // Крупнее текст
          "font-semibold", // Жирнее шрифт
          "touch-manipulation",
          "active:scale-95", // Press feedback
          "transition-all duration-150",
          "shadow-lg hover:shadow-xl" // Более заметные тени
        ]
      )}
      {...props}
    />
  );
});
MobileButton.displayName = "MobileButton";

// Мобильный input с улучшенной доступностью
export const MobileInput = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<typeof Input>
>(({ className, ...props }, ref) => {
  const isMobile = isMobileDevice();
  
  return (
    <Input
      ref={ref}
      className={cn(
        className,
        isMobile && [
          "h-12", // Увеличенная высота
          "text-lg", // Крупнее текст для читаемости
          "px-4", // Больше внутренних отступов
          "rounded-lg", // Более крупные радиусы
          "border-2", // Более толстые границы
          "focus:border-4", // Еще более заметный focus
          "touch-manipulation"
        ]
      )}
      {...props}
    />
  );
});
MobileInput.displayName = "MobileInput";

// Мобильный слайдер с увеличенными touch-targets
export const MobileSlider = React.forwardRef<
  React.ElementRef<typeof Slider>,
  React.ComponentProps<typeof Slider>
>(({ className, ...props }, ref) => {
  const isMobile = isMobileDevice();
  
  return (
    <Slider
      ref={ref}
      className={cn(
        className,
        isMobile && [
          "touch-manipulation",
          // Увеличиваем размер thumb для лучшего touch-интерфейса
          "[&_.slider-thumb]:h-6 [&_.slider-thumb]:w-6",
          "[&_.slider-track]:h-2", // Толще трек
        ]
      )}
      {...props}
    />
  );
});
MobileSlider.displayName = "MobileSlider";

// Мобильный лейбл с улучшенной типографикой
export const MobileLabel = React.forwardRef<
  React.ElementRef<typeof Label>,
  React.ComponentProps<typeof Label>
>(({ className, ...props }, ref) => {
  const isMobile = isMobileDevice();
  
  return (
    <Label
      ref={ref}
      className={cn(
        className,
        isMobile && [
          "text-base", // Крупнее текст
          "font-semibold", // Жирнее шрифт
          "mb-3", // Больше отступ снизу
          "leading-relaxed" // Увеличенная высота строки
        ]
      )}
      {...props}
    />
  );
});
MobileLabel.displayName = "MobileLabel";

// Контейнер для мобильной сетки
export const MobileGrid = ({ 
  children, 
  className,
  cols = 1,
  ...props 
}: {
  children: React.ReactNode;
  className?: string;
  cols?: 1 | 2;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const isMobile = isMobileDevice();
  
  return (
    <div
      className={cn(
        // Базовая сетка
        "grid gap-4",
        // Адаптивные колонки
        cols === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2",
        // Мобильные оптимизации
        isMobile && [
          "gap-6", // Больше отступы для мобильных
          "px-2", // Небольшие боковые отступы
        ],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// Sticky header для мобильных
export const MobileStickyHeader = ({ 
  children, 
  className,
  ...props 
}: {
  children: React.ReactNode;
  className?: string;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const isMobile = isMobileDevice();
  
  if (!isMobile) {
    return <div className={className} {...props}>{children}</div>;
  }
  
  return (
    <div
      className={cn(
        "sticky top-0 z-50",
        "bg-white/95 backdrop-blur-sm",
        "border-b border-gray-200",
        "px-4 py-3",
        "shadow-sm",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// Компонент для безопасной области на iOS
export const SafeArea = ({ 
  children, 
  className,
  ...props 
}: {
  children: React.ReactNode;
  className?: string;
} & React.HTMLAttributes<HTMLDivElement>) => {
  const isMobile = isMobileDevice();
  
  return (
    <div
      className={cn(
        isMobile && [
          "pb-safe", // Учитываем safe area на iOS
          "px-safe" // Боковые safe areas для landscape
        ],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// Touch-friendly tabs для мобильных
export const MobileTabs = ({ 
  tabs, 
  activeTab, 
  onTabChange,
  className 
}: {
  tabs: Array<{ id: string; label: string; icon?: React.ReactNode }>;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
}) => {
  const isMobile = isMobileDevice();
  
  return (
    <div className={cn("flex overflow-x-auto", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex-shrink-0 flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
            "border-b-2 border-transparent",
            isMobile && [
              "min-h-[48px]", // Минимальная высота для touch
              "px-6 py-4", // Больше padding
              "text-base", // Крупнее текст
              "touch-manipulation"
            ],
            activeTab === tab.id
              ? "border-blue-500 text-blue-600 bg-blue-50"
              : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
          )}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

// Мобильная модалка с улучшенным UX
export const MobileModal = ({ 
  isOpen, 
  onClose, 
  children, 
  title,
  className 
}: {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  className?: string;
}) => {
  const isMobile = isMobileDevice();
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div
        className={cn(
          "relative w-full max-w-lg bg-white shadow-xl",
          isMobile 
            ? [
                "rounded-t-2xl", // Скругление только сверху
                "max-h-[90vh]", // Не занимаем весь экран
                "animate-in slide-in-from-bottom duration-300"
              ]
            : [
                "rounded-lg",
                "mx-4",
                "animate-in fade-in zoom-in-95 duration-200"
              ],
          className
        )}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">{title}</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            >
              ✕
            </button>
          </div>
        )}
        
        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[calc(90vh-4rem)]">
          {children}
        </div>
      </div>
    </div>
  );
};

export {
  MobileCard as Card,
  MobileButton as Button,
  MobileInput as Input,
  MobileLabel as Label,
  MobileSlider as Slider
} from './mobile-optimized';
