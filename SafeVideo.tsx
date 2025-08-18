import React, { useState, useRef, useEffect } from 'react';
import { getImgurThumbnail, getOptimizedExternalUrl } from '../utils/externalImageHandler';
import OptimizedImage from './OptimizedImage';

interface SafeVideoProps {
  src: string;
  className?: string;
  style?: React.CSSProperties;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  playsInline?: boolean;
  controls?: boolean;
  fallbackImage?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export default function SafeVideo({
  src,
  className,
  style,
  autoPlay = true,
  loop = true,
  muted = true,
  playsInline = true,
  controls = false,
  fallbackImage,
  onLoad,
  onError
}: SafeVideoProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [canPlay, setCanPlay] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedData = () => {
      setIsLoading(false);
      setCanPlay(true);
      onLoad?.();
      
      // Попытка автовоспроизведения
      if (autoPlay) {
        video.play().catch(err => {
          console.warn('Autoplay failed:', err);
        });
      }
    };

    const handleError = () => {
      console.error('Video loading error:', src);
      setHasError(true);
      setIsLoading(false);
      onError?.();
    };

    const handleCanPlay = () => {
      setCanPlay(true);
    };

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('error', handleError);
    video.addEventListener('canplay', handleCanPlay);

    // Проверка поддержки формата
    const canPlayType = video.canPlayType('video/mp4');
    if (canPlayType === '') {
      console.warn('MP4 format not supported');
      setHasError(true);
    }

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('error', handleError);
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, [src, autoPlay, onLoad, onError]);

  if (hasError) {
    // Для imgur видео пытаемся использовать thumbnail
    const thumbnailSrc = src.includes('imgur.com') ? getImgurThumbnail(src) : fallbackImage;
    
    if (thumbnailSrc) {
      return (
        <OptimizedImage
          src={thumbnailSrc}
          alt="Электромонтаж СПб - видео работ электрика SPB ELECTRO"
          className={className}
          style={style}
          width={800}
          height={600}
          fallback={fallbackImage}
        />
      );
    }
  }

  return (
    <div className={`relative ${className || ''}`} style={style}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      )}
      
      <video
        ref={videoRef}
        src={src}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline={playsInline}
        controls={controls}

        className={`w-full h-full object-cover ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
        preload="metadata"
      >
        <source src={src} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {hasError && !fallbackImage && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-white">
          <div className="text-center">
            <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <p className="text-sm">Видео недоступно</p>
          </div>
        </div>
      )}
    </div>
  );
}
