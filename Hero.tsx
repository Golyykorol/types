import React, { useState, useEffect, useMemo } from 'react';
import { useRequestForm } from '../App';
import { useSiteSettings } from '../hooks/useSiteSettings';

// SVG иконки
const PhoneIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
  </svg>
);

const MessageCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
  </svg>
);

const ZapIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"></polygon>
  </svg>
);

const ShieldIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"></path>
  </svg>
);

const AwardIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="8" r="7"></circle>
    <polyline points="8.21,13.89 7,23 12,20 17,23 15.79,13.88"></polyline>
  </svg>
);

const CalculatorIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
    <line x1="8" y1="6" x2="16" y2="6"></line>
    <line x1="8" y1="10" x2="16" y2="10"></line>
    <line x1="8" y1="14" x2="16" y2="14"></line>
    <line x1="8" y1="18" x2="16" y2="18"></line>
  </svg>
);

const ChevronDownIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="6,9 12,15 18,9"></polyline>
  </svg>
);

export default function Hero() {
  const { openForm } = useRequestForm();
  const [isMobile, setIsMobile] = useState(false);
  const { settings } = useSiteSettings();
  const telHref = useMemo(() => `tel:${settings.phone.replace(/[^\d+]/g, '')}`, [settings.phone]);

  useEffect(() => {
    const checkDevice = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  const handleSpecialistCall = () => {
    if (isMobile) {
      window.location.href = telHref;
    } else {
      openForm('Консультация по электромонтажу');
    }
  };

  const handleServiceOrder = (serviceName: string) => {
    openForm(serviceName);
  };

  return (
    <section className="hero-section-clean safe-top">
      {/* Анимированные частицы на фоне */}
      <div className="hero-particles">
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
      </div>
      
      <div className="hero-content-clean">
        {/* Главный заголовок */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight text-white">
          SPB ELECTRO
        </h1>
        
        <div className="text-xl sm:text-2xl md:text-3xl mb-8 text-white opacity-90 font-medium">
          Профессиональный электромонтаж в Санкт-Петербурге
        </div>
        
        <p className="text-lg sm:text-xl md:text-2xl mb-8 text-white opacity-80 max-w-4xl mx-auto leading-relaxed">
          <span className="font-semibold">Черновой монтаж</span> • <span className="font-semibold">Проект снабжения</span> • <span className="font-semibold">Комплексные решения</span>
        </p>

        {/* Ключевые услуги */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 px-2 max-w-5xl mx-auto">
          <button
            onClick={() => handleServiceOrder('Черновой электромонтаж')}
            className="hero-service-card"
          >
            <div className="hero-service-icon">⚡</div>
            <div className="hero-service-title">Черновой электромонтаж</div>
            <div className="hero-service-desc">Разводка кабелей, установка коробок и автоматов</div>
            <div className="hero-service-price">от 1 700 ₽/м²</div>
          </button>
          
          <button
            onClick={() => handleServiceOrder('Проект электроснабжения')}
            className="hero-service-card"
          >
            <div className="hero-service-icon">📐</div>
            <div className="hero-service-title">Проект снабжения</div>
            <div className="hero-service-desc">Проектирование и расчет электроснабжения</div>
            <div className="hero-service-price">от 35 000 ₽</div>
          </button>
          
          <button
            onClick={() => handleServiceOrder('Электромонтаж под ключ')}
            className="hero-service-card sm:col-span-2 lg:col-span-1"
          >
            <div className="hero-service-icon">🏠</div>
            <div className="hero-service-title">Электромонтаж под ключ</div>
            <div className="hero-service-desc">Полный комплекс работ до светильников</div>
            <div className="hero-service-price">от 2 500 ₽/м²</div>
          </button>
        </div>

        {/* Преимущества */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10 px-2 max-w-4xl mx-auto">
          <div className="hero-benefit">
            <ZapIcon />
            <div>
              <div className="hero-benefit-title">Быстро</div>
              <div className="hero-benefit-desc">Сроки от 7 дней</div>
            </div>
          </div>
          <div className="hero-benefit">
            <ShieldIcon />
            <div>
              <div className="hero-benefit-title">Качественно</div>
              <div className="hero-benefit-desc">Гарантия 5 лет</div>
            </div>
          </div>
          <div className="hero-benefit">
            <AwardIcon />
            <div>
              <div className="hero-benefit-title">Опытно</div>
              <div className="hero-benefit-desc">Более 50 объектов</div>
            </div>
          </div>
        </div>
        
        {/* Основные кнопки действий */}
        <div className="flex flex-col gap-4 justify-center items-center px-4 sm:px-0 sm:flex-row sm:gap-6 mb-8">
          <button
            onClick={handleSpecialistCall}
            className="hero-btn-white flex items-center justify-center space-x-3 w-full sm:w-auto min-w-[280px]"
          >
            {isMobile ? <PhoneIcon /> : <MessageCircleIcon />}
            <span className="font-semibold">{isMobile ? 'Позвонить сейчас' : 'Заказать расчет'}</span>
            <span>→</span>
          </button>

          <button
            onClick={() => document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' })}
            className="hero-btn-outline flex items-center justify-center space-x-3 w-full sm:w-auto min-w-[250px]"
          >
            <CalculatorIcon />
            <span>Калькулятор стоимости</span>
          </button>
          
          <a
            href={telHref}
            className="hero-btn-phone flex items-center justify-center space-x-3 w-full sm:w-auto min-w-[250px] sm:hidden"
          >
            <PhoneIcon />
            <span>{settings.phone}</span>
          </a>
        </div>

        {/* Зоны обслуживания */}
        <div className="text-center mb-8 text-white opacity-80 px-2">
          <div className="text-lg mb-2">🏙️ Работаем в Санкт-Петербурге и Ленинградской области</div>
          <div className="text-sm">
            Приморский • Василеостровский • Невский • Всеволожский • Гатчинский районы
          </div>
        </div>

        {/* Популярные запросы */}
        <div className="text-center text-sm text-white opacity-80 px-2 max-w-4xl mx-auto">
          <div className="mb-3">Популярные услуги:</div>
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              'Черновой электромонтаж',
              'Проект электроснабжения',
              'Электрика под ключ',
              'Технические условия',
              'Умный дом',
              'Разводка в квартире'
            ].map((service, index) => (
              <button
                key={index}
                onClick={() => handleServiceOrder(service)}
                className="hero-tag"
              >
                {service}
              </button>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <div
            className="text-white opacity-60 cursor-pointer hidden sm:block animate-bounce hover:opacity-100 transition-opacity"
            onClick={() => document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <ChevronDownIcon />
          </div>
        </div>
      </div>
    </section>
  );
}