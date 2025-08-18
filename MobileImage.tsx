import React, { useState, useEffect } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface MobileImageProps {
  src: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  fallback?: string;
  priority?: boolean;
}

export default function MobileImage({ 
  src, 
  alt = '', 
  className, 
  style,
  fallback,
  priority = false
}: MobileImageProps) {
  const [imageSrc, setImageSrc] = useState<string>('');
  const [isVisible, setIsVisible] = useState(false);
  const [hasError, setHasError] = useState(false);
  
  useEffect(() => {
    // Для приоритетных изображений загружаем сразу
    if (priority) {
      setImageSrc(src);
      return;
    }
    
    // Используем Intersection Observer для ленивой загрузки
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      {
        rootMargin: '50px',
        threshold: 0.01
      }
    );
    
    const element = document.getElementById(`mobile-image-${src}`);
    if (element) {
      observer.observe(element);
    }
    
    return () => {
      if (element) {
        observer.unobserve(element);
      }
    };
  }, [src, priority]);
  
  useEffect(() => {
    if (isVisible || priority) {
      setImageSrc(src);
    }
  }, [isVisible, src, priority]);
  
  // Placeholder для загрузки
  const placeholder = fallback || `data:image/svg+xml,%3Csvg width='400' height='300' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='400' height='300' fill='%23f3f4f6'/%3E%3C/svg%3E`;
  
  if (hasError) {
    return <ImageWithFallback src={src} alt={alt} className={className} style={style} />;
  }
  
  return (
    <div id={`mobile-image-${src}`} className="relative">
      {!isVisible && !priority && (
        <img
          src={placeholder}
          alt={alt}
          className={className}
          style={style}
          loading="lazy"
        />
      )}
      {(isVisible || priority) && imageSrc && (
        <img
          src={imageSrc}
          alt={alt}
          className={className}
          style={style}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => {
            console.warn('MobileImage error:', src);
            setHasError(true);
          }}
        />
      )}
    </div>
  );
}
