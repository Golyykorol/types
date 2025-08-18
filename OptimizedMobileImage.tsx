import React, { useState, useEffect, useRef } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface OptimizedMobileImageProps {
  src: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  width?: number;
  height?: number;
  priority?: boolean;
  aspectRatio?: string;
}

export default function OptimizedMobileImage({ 
  src, 
  alt = '', 
  className = '', 
  style,
  width,
  height,
  priority = false,
  aspectRatio = '16/9'
}: OptimizedMobileImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Проверка мобильного устройства
  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
  
  useEffect(() => {
    if (priority || !isMobile) {
      setIsInView(true);
      return;
    }
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        // Увеличиваем rootMargin для раннего начала загрузки
        rootMargin: '200px',
        threshold: 0.01
      }
    );
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    return () => observer.disconnect();
  }, [priority, isMobile]);
  
  // Предзагрузка для приоритетных изображений
  useEffect(() => {
    if (priority && src) {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = src;
      document.head.appendChild(link);
      
      return () => {
        document.head.removeChild(link);
      };
    }
  }, [priority, src]);
  
  const handleLoad = () => {
    setIsLoaded(true);
  };
  
  const handleError = () => {
    console.warn('OptimizedMobileImage failed to load:', src);
    setHasError(true);
  };
  
  // Оптимизация URL для мобильных
  const optimizedSrc = React.useMemo(() => {
    if (!isMobile || !src) return src;
    
    // Для Figma API - добавляем параметры оптимизации
    if (src.includes('figma-alpha-api.s3')) {
      const url = new URL(src);
      url.searchParams.set('w', width?.toString() || '800');
      url.searchParams.set('q', '75');
      return url.toString();
    }
    
    return src;
  }, [src, width, isMobile]);
  
  if (hasError) {
    return <ImageWithFallback src={src} alt={alt} className={className} style={style} />;
  }
  
  const containerStyle: React.CSSProperties = {
    position: 'relative',
    backgroundColor: '#f3f4f6',
    aspectRatio: aspectRatio,
    overflow: 'hidden',
    ...style
  };
  
  const imageStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    opacity: isLoaded ? 1 : 0,
    transition: 'opacity 0.3s ease-in-out'
  };
  
  return (
    <div 
      ref={containerRef}
      className={`image-container ${className}`}
      style={containerStyle}
    >
      {/* Анимированный плейсхолдер */}
      {!isLoaded && (
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(90deg, #f3f4f6 0%, #e5e7eb 50%, #f3f4f6 100%)',
            backgroundSize: '200% 100%',
            animation: 'image-loading 1.5s ease-in-out infinite'
          }}
        />
      )}
      
      {/* Изображение загружается только когда в области видимости */}
      {isInView && (
        <img
          ref={imgRef}
          src={optimizedSrc}
          alt={alt}
          style={imageStyle}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={handleLoad}
          onError={handleError}
          width={width}
          height={height}
        />
      )}
    </div>
  );
}
