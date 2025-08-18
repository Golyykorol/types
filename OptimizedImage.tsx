import React, { CSSProperties, useEffect } from 'react';
import { useOptimizedImage, generateBlurPlaceholder } from '../utils/imageOptimizer';
import { startImageLoadTracking, completeImageLoadTracking } from '../utils/imagePerformanceMonitor';

interface OptimizedImageProps {
  src: string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  fallback?: string;
  priority?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
}

export default function OptimizedImage({
  src,
  alt = '',
  className = '',
  style = {},
  fallback,
  priority = false,
  sizes,
  width,
  height,
  objectFit = 'cover'
}: OptimizedImageProps) {
  const { 
    src: optimizedSrc, 
    isLoading, 
    error, 
    elementRef 
  } = useOptimizedImage(src, { fallback, priority, sizes });
  
  // Отслеживание производительности
  useEffect(() => {
    if (optimizedSrc && !error) {
      const startTime = startImageLoadTracking(optimizedSrc);
      
      const img = new Image();
      img.onload = () => {
        completeImageLoadTracking(optimizedSrc, startTime, {
          cached: img.complete && img.naturalHeight !== 0
        });
      };
      img.onerror = () => {
        completeImageLoadTracking(optimizedSrc, startTime, {
          error: 'Failed to load'
        });
      };
      img.src = optimizedSrc;
    }
  }, [optimizedSrc, error]);

  // Генерируем размытый placeholder
  const placeholder = generateBlurPlaceholder(width || 400, height || 300);
  
  // Базовые стили для контейнера
  const containerStyle: CSSProperties = {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#f3f4f6',
    ...style
  };
  
  // Стили для изображения
  const imageStyle: CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit,
    transition: 'opacity 0.3s ease-in-out'
  };

  return (
    <div 
      ref={elementRef}
      className={`optimized-image-container ${className}`}
      style={containerStyle}
    >
      {/* Blur placeholder */}
      {isLoading && (
        <img
          src={placeholder}
          alt=""
          style={{
            ...imageStyle,
            filter: 'blur(20px)',
            transform: 'scale(1.1)'
          }}
          aria-hidden="true"
        />
      )}
      
      {/* Основное изображение */}
      {optimizedSrc && !error && (
        <img
          src={optimizedSrc}
          alt={alt}
          style={{
            ...imageStyle,
            opacity: isLoading ? 0 : 1,
            position: isLoading ? 'absolute' : 'relative',
            top: 0,
            left: 0
          }}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          sizes={sizes}
          width={width}
          height={height}
        />
      )}
      
      {/* Состояние ошибки */}
      {error && (
        <div 
          className="flex items-center justify-center h-full w-full bg-gray-100"
          style={{ minHeight: height || '200px' }}
        >
          <div className="text-center p-4">
            <svg 
              className="w-12 h-12 mx-auto mb-2 text-gray-400"
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
              />
            </svg>
            <p className="text-sm text-gray-500">{alt || 'Изображение недоступно'}</p>
          </div>
        </div>
      )}
      
      {/* Индикатор загрузки */}
      {isLoading && !error && (
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)' }}
        >
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
        </div>
      )}
    </div>
  );
}