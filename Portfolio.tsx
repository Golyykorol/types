import React, { useEffect, useMemo, useState } from 'react';
import { usePortfolio } from '../hooks/usePortfolio';
import { fetchProjectMedia, PortfolioMedia } from '../hooks/usePortfolio';
import OptimizedImage from './OptimizedImage';
import { useSiteSettings } from '../hooks/useSiteSettings';

// SVG иконки
const MapPinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const ZapIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"></polygon>
  </svg>
);

const BuildingIcon = () => (
  <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
    <path d="M3 21h18"/>
    <path d="M5 21V7l8-4v18"/>
    <path d="M19 21V11l-6-4"/>
    <path d="M9 9v.01"/>
    <path d="M9 12v.01"/>
    <path d="M9 15v.01"/>
    <path d="M9 18v.01"/>
  </svg>
);

const LoadingSpinner = () => (
  <div className="flex items-center justify-center py-12">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
    <span className="ml-3 text-gray-500">Загружаем проекты...</span>
  </div>
);

// Импортируем тип PortfolioProject
import { PortfolioProject } from '../hooks/usePortfolio';

// Дефолтные проекты для случая, когда данные еще не загружены
const defaultProjects: PortfolioProject[] = [
  {
    id: 'default-1',
    title: 'Коттедж в Пушкине',
    location: 'г. Пушкин, ЛО',
    date: '2024',
    description: 'Полный электромонтаж 3-этажного коттеджа площадью 250 м²',
    imageUrl: '/images/portfolio/cottage.jpg',
    features: ['Умный дом', 'Наружное освещение', 'Заземление'],
    created_at: '2024-01-01T00:00:00.000Z'
  },
  {
    id: 'default-2',
    title: 'Квартира в ЖК "Северный"',
    location: 'СПб, Приморский район',
    date: '2024',
    description: 'Замена электропроводки в 3-комнатной квартире',
    imageUrl: '/images/portfolio/apartment.jpg',
    features: ['Современный дизайн', 'LED освещение', 'Встроенная техника'],
    created_at: '2024-01-02T00:00:00.000Z'
  },
  {
    id: 'default-3',
    title: 'Дача в Всеволожском районе',
    location: 'Всеволожский район, ЛО',
    date: '2024',
    description: 'Электроснабжение дачного участка и дома',
    imageUrl: '/images/portfolio/dacha.jpg',
    features: ['Подключение к сети', 'Уличное освещение', 'Система полива'],
    created_at: '2024-01-03T00:00:00.000Z'
  }
];

export default function Portfolio() {
  // ✅ ИСПРАВЛЕНО: используем правильные поля из хука
  const { items, loading, error } = usePortfolio();
  const [isMobile, setIsMobile] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeMedia, setActiveMedia] = useState<PortfolioMedia[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const { settings } = useSiteSettings();
  const telHref = useMemo(() => `tel:${settings.phone.replace(/[^\d+]/g, '')}`, [settings.phone]);
  
  useEffect(() => {
    setIsMobile(/iPhone|iPad|iPod|Android|YaBrowser|Mobile/i.test(navigator.userAgent) ||
                (window.innerWidth <= 768 && ('ontouchstart' in window || navigator.maxTouchPoints > 0)));
  }, []);

  // ✅ ИСПРАВЛЕНО: безопасная проверка на undefined и null
  const projects = Array.isArray(items) ? items : [];
  
  // Используем данные из API или дефолтные проекты
  const displayProjects = projects.length > 0 ? projects : defaultProjects;
  const openGallery = async (projectId: string) => {
    setActiveProjectId(projectId);
    const media = await fetchProjectMedia(projectId);
    setActiveMedia(media);
    setActiveIndex(0);
    setGalleryOpen(true);
  };

  const closeGallery = () => {
    setGalleryOpen(false);
    setActiveProjectId(null);
    setActiveMedia([]);
    setActiveIndex(0);
  };

  const prevItem = () => {
    if (activeMedia.length === 0) return;
    setActiveIndex((i) => (i - 1 + activeMedia.length) % activeMedia.length);
  };

  const nextItem = () => {
    if (activeMedia.length === 0) return;
    setActiveIndex((i) => (i + 1) % activeMedia.length);
  };

  // Функция для создания SEO-оптимизированного alt-текста
  const createSEOAltText = (projectTitle: string) => {
    return `Электромонтаж СПб - ${projectTitle} - работы электрика SPB ELECTRO`;
  };

  return (
    <section id="portfolio" className="section section-gray">
      <div className="container">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-900">
            Выполненные проекты электромонтажа
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Ознакомьтесь с нашими реализованными проектами электромонтажа
          </p>
        </div>

        {loading && <LoadingSpinner />}
        
        {error && !loading && (
          <div className="text-center py-8">
            <div className="text-orange-500 mb-2">⚠️ Проблема с загрузкой портфолио</div>
            <div className="text-gray-500 text-sm">Показываем примеры проектов</div>
            <div className="text-xs text-gray-400 mt-1">Ошибка: {error}</div>
          </div>
        )}
        
        {!loading && (
          <>
            {projects.length === 0 && !error && (
              <div className="text-center py-8">
                <div className="text-orange-500 mb-2">⚡ Показываем примеры проектов</div>
                <div className="text-gray-500 text-sm">Актуальное портфолио обновляется администратором</div>
              </div>
            )}
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayProjects.map((project) => (
                <div 
                  key={project.id}
                  className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group"
                  onClick={() => openGallery(project.id)}
                >
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                    {project.imageUrl ? (
                      <OptimizedImage
                        src={project.imageUrl}
                        alt={createSEOAltText(project.title)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        fallback={`data:image/svg+xml,%3Csvg width='400' height='300' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='400' height='300' fill='%23e5e7eb'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af' font-family='Arial' font-size='16'%3E${encodeURIComponent(project.title)}%3C/text%3E%3C/svg%3E`}
                        width={400}
                        height={300}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        priority={false}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400">
                        <BuildingIcon />
                      </div>
                    )}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2">
                      <ZapIcon />
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xl font-semibold text-gray-900">{project.title}</h3>
                      <span className="text-sm text-gray-500">{project.date}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 mb-3">
                      <MapPinIcon />
                      <span className="text-sm text-gray-500">{project.location}</span>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">{project.description}</p>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {/* ✅ ИСПРАВЛЕНО: безопасная проверка features */}
                      {Array.isArray(project.features) && project.features.map((feature, featureIndex) => (
                        <span 
                          key={featureIndex}
                          className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openGallery(project.id);
                      }}
                      className="w-full mt-2 py-2 text-center bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition-colors duration-200 flex items-center justify-center"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2">
                        <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"></path>
                        <path d="M2 12s3-9 10-9 10 9 10 9-3 9-10 9-10-9-10-9z"></path>
                      </svg>
                      Посмотреть работу
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {galleryOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={closeGallery}>
            <div className="relative max-w-5xl w-full max-h-[90vh] bg-transparent" onClick={(e) => e.stopPropagation()}>
              <button 
                className="absolute top-2 right-2 bg-white/90 hover:bg-white rounded-full px-4 py-2 text-sm font-medium z-10 flex items-center transition-colors" 
                onClick={closeGallery}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-1">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
                Закрыть
              </button>
              
              {activeMedia.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center">
                  <div className="mb-4 text-gray-400">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                      <circle cx="8.5" cy="8.5" r="1.5"></circle>
                      <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-800">Фотографии загружаются</h3>
                  <p className="text-gray-600">Фото и видео материалы для этого проекта скоро будут доступны</p>
                  <button 
                    className="mt-6 bg-green-50 hover:bg-green-100 text-green-700 px-6 py-2 rounded-lg transition-colors"
                    onClick={closeGallery}
                  >
                    Вернуться к проектам
                  </button>
                </div>
              ) : (
                <div className="relative bg-black rounded-xl overflow-hidden">
                  <button 
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white rounded-full w-12 h-12 flex items-center justify-center text-2xl transition-colors z-10" 
                    onClick={prevItem}
                  >
                    ‹
                  </button>
                  <button 
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white rounded-full w-12 h-12 flex items-center justify-center text-2xl transition-colors z-10" 
                    onClick={nextItem}
                  >
                    ›
                  </button>
                  
                  <div className="flex items-center justify-center min-h-[60vh] bg-black/50">
                    {activeMedia[activeIndex]?.media_type === 'video' ? (
                      <video 
                        src={activeMedia[activeIndex]?.public_url || ''} 
                        className="max-h-[80vh] max-w-full" 
                        controls 
                        playsInline 
                        autoPlay
                      />
                    ) : (
                      <img 
                        src={activeMedia[activeIndex]?.public_url || ''} 
                        className="max-h-[80vh] max-w-full object-contain" 
                        alt={`Фото проекта ${activeProjectId}`}
                      />
                    )}
                  </div>
                  
                  <div className="p-3 bg-black/80">
                    <div className="text-white text-sm mb-2 px-1">
                      {activeIndex + 1} из {activeMedia.length} {activeMedia[activeIndex]?.media_type === 'video' ? '(видео)' : '(фото)'}
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1">
                      {activeMedia.map((m, i) => (
                        <button 
                          key={m.id} 
                          className={`h-16 overflow-hidden rounded ${i === activeIndex ? 'ring-2 ring-green-400' : 'opacity-70 hover:opacity-100'} transition-all`} 
                          onClick={() => setActiveIndex(i)}
                        >
                          {m.media_type === 'video' ? (
                            <div className="relative w-full h-full">
                              <video src={m.public_url || ''} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="white" stroke="none">
                                  <polygon points="5,3 19,12 5,21"></polygon>
                                </svg>
                              </div>
                            </div>
                          ) : (
                            <img src={m.public_url || ''} className="w-full h-full object-cover" alt="" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-4">
            Хотите увидеть больше проектов или обсудить свой?
          </p>
          <a 
            href={telHref} 
            className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 inline-block"
          >
            Связаться с нами
          </a>
        </div>
      </div>
    </section>
  );
}