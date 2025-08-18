import React, { useState, useEffect } from 'react';
import { getCachedDataURL, createSafeResourceUrl } from '../utils/resources';

interface SafeImageProps {
  src: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  fallback?: string;
  onLoad?: () => void;
  onError?: () => void;
}

/**
 * Безопасный компонент изображения с автоматической конвертацией в dataURL
 * для избежания CORS проблем в html2canvas
 */
export default function SafeImage({ 
  src, 
  alt = '', 
  className, 
  style, 
  fallback,
  onLoad,
  onError 
}: SafeImageProps) {
  const [imageSrc, setImageSrc] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);

  useEffect(() => {
    let mounted = true;

    const loadImage = async () => {
      try {
        setIsLoading(true);
        setHasError(false);

        // Если src начинается с data: или blob:, используем как есть
        if (src.startsWith('data:') || src.startsWith('blob:')) {
          if (mounted) {
            setImageSrc(src);
            setIsLoading(false);
            onLoad?.();
          }
          return;
        }

        // Создаем безопасный URL
        const safeUrl = src.startsWith('http') ? src : createSafeResourceUrl(src);
        
        // Для GIF файлов не конвертируем в dataURL чтобы сохранить анимацию
        if (src.toLowerCase().endsWith('.gif')) {
          if (mounted) {
            setImageSrc(safeUrl);
            setIsLoading(false);
            onLoad?.();
          }
          return;
        }
        
        // Проверяем, является ли это мобильным устройством
        const isMobile = /iPhone|iPad|iPod|Android|YaBrowser|Mobile/i.test(navigator.userAgent) ||
                        (window.innerWidth <= 768 && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
        
        // Для мобильных устройств и внешних URL, сначала пытаемся загрузить напрямую
        if (src.startsWith('https://')) {
          const testImg = new Image();
          testImg.crossOrigin = 'anonymous';
          
          try {
            await new Promise((resolve, reject) => {
              const timeout = setTimeout(() => reject(new Error('Timeout')), isMobile ? 10000 : 5000);
              testImg.onload = () => {
                clearTimeout(timeout);
                resolve(true);
              };
              testImg.onerror = () => {
                clearTimeout(timeout);
                reject(new Error('Failed to load'));
              };
              testImg.src = safeUrl;
            });
            
            if (mounted) {
              setImageSrc(safeUrl);
              setIsLoading(false);
              onLoad?.();
              return;
            }
          } catch (directLoadError) {
            console.log('Direct load failed, trying dataURL conversion');
          }
        }
        
        // Для мобильных устройств используем оригинальный URL если конвертация не удалась
        if (isMobile && attemptCount > 0) {
          if (mounted) {
            setImageSrc(safeUrl);
            setIsLoading(false);
            onLoad?.();
          }
          return;
        }
        
        // Конвертируем в dataURL для избежания CORS проблем
        const dataUrl = await getCachedDataURL(safeUrl);
        
        if (mounted) {
          setImageSrc(dataUrl);
          setIsLoading(false);
          onLoad?.();
        }
      } catch (error) {
        console.warn('Failed to load image:', src, error);
        
        if (mounted) {
          setHasError(true);
          setIsLoading(false);
          setAttemptCount(prev => prev + 1);
          
          // Пытаемся использовать fallback
          if (fallback) {
            setImageSrc(fallback);
            onLoad?.();
          } else if (attemptCount < 2) {
            // Используем оригинальный src как последний шанс
            const finalUrl = src.startsWith('http') ? src : createSafeResourceUrl(src);
            setImageSrc(finalUrl);
          }
          
          onError?.();
        }
      }
    };

    loadImage();

    return () => {
      mounted = false;
    };
  }, [src, fallback, onLoad, onError, attemptCount]);

  if (isLoading) {
    return (
      <div 
        className={className}
        style={{
          ...style,
          backgroundColor: '#f3f4f6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: style?.height || '100px',
          minWidth: style?.width || '100px'
        }}
      >
        {/* Простой индикатор загрузки */}
        <div style={{ 
          width: '20px', 
          height: '20px', 
          border: '2px solid #e5e7eb',
          borderTop: '2px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite' 
        }} />
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      style={style}
      crossOrigin="anonymous"
      loading="lazy"
      decoding="async"
      onError={(e) => {
        const imgElement = e.target as HTMLImageElement;
        console.warn('Image onError triggered:', imgElement.src);
        
        if (!hasError) {
          setHasError(true);
          if (fallback && imageSrc !== fallback) {
            setImageSrc(fallback);
          } else {
            // Для мобильных устройств показываем placeholder
            const placeholder = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2U1ZTdlYiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSIgZmlsbD0iIzljYTNhZiIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE2Ij7wn5GLPC90ZXh0Pjwvc3ZnPg==`;
            setImageSrc(placeholder);
          }
        }
      }}
    />
  );
}

