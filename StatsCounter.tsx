import React, { useState, useEffect, useRef } from 'react';

// Иконки для статистики
const HomeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9,22 9,12 15,12 15,22"/>
  </svg>
);

const CalendarIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const ShieldCheckIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
    <path d="M9 12l2 2 4-4"/>
  </svg>
);

const StarIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
  </svg>
);

interface CounterProps {
  end: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
}

const AnimatedCounter: React.FC<CounterProps> = ({ 
  end, 
  duration = 2000, 
  suffix = '', 
  prefix = '' 
}) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const counterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setIsVisible(true);
          setHasAnimated(true);
        }
      },
      { threshold: 0.5 }
    );

    if (counterRef.current) {
      observer.observe(counterRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number | null = null;
    const startValue = 0;

    const animate = (currentTime: number) => {
      if (startTime === null) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      // Easing function for smoother animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(easeOutQuart * (end - startValue) + startValue);
      
      setCount(currentCount);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [isVisible, end, duration]);

  return (
    <div ref={counterRef}>
      <span className="text-2xl sm:text-3xl font-bold text-green-500">
        {prefix}{count}{suffix}
      </span>
    </div>
  );
};

interface StatItemProps {
  icon: React.ReactNode;
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
  description: string;
}

const StatItem: React.FC<StatItemProps> = ({ 
  icon, 
  value, 
  suffix, 
  prefix, 
  label, 
  description 
}) => (
  <div className="card-clean text-center group hover:scale-105 transition-all duration-300">
    <div className="flex justify-center mb-3 text-green-500 group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <AnimatedCounter 
      end={value} 
      suffix={suffix} 
      prefix={prefix}
      duration={2500}
    />
    <div className="font-semibold text-slate-800 mt-2 mb-1">
      {label}
    </div>
    <div className="text-sm text-slate-600">
      {description}
    </div>
  </div>
);

export default function StatsCounter() {
  const stats = [
    {
      icon: <HomeIcon />,
      value: 50,
      suffix: '+',
      label: 'Домов подключено',
      description: 'Успешно выполненных проектов'
    },
    {
      icon: <CalendarIcon />,
      value: 5,
      suffix: ' лет',
      label: 'Опыта работы',
      description: 'Профессиональной деятельности'
    },
    {
      icon: <ShieldCheckIcon />,
      value: 100,
      suffix: '%',
      label: 'Гарантия качества',
      description: 'На все виды работ'
    },
    {
      icon: <StarIcon />,
      value: 5,
      suffix: ' лет',
      label: 'Гарантийный срок',
      description: 'На выполненные работы'
    }
  ];

  return (
    <section className="section-gray py-12 md:py-16">
      <div className="container">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-4">
            Наши достижения в цифрах
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Доверьте свой дом профессионалам с проверенным опытом и репутацией
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, index) => (
            <StatItem
              key={index}
              icon={stat.icon}
              value={stat.value}
              suffix={stat.suffix}
              label={stat.label}
              description={stat.description}
            />
          ))}
        </div>

        {/* Дополнительная информация */}
        <div className="mt-8 md:mt-12 text-center">
          <div className="card-clean max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-xl font-bold text-green-500 mb-2">
                  SPB ELECTRO
                </div>
                <div className="text-sm text-slate-600">
                  Ваш надежный партнер в электромонтаже
                </div>
              </div>
              <div>
                <div className="text-xl font-bold text-green-500 mb-2">
                  СПб и ЛО
                </div>
                <div className="text-sm text-slate-600">
                  Обслуживаем весь регион
                </div>
              </div>
              <div>
                <div className="text-xl font-bold text-green-500 mb-2">
                  24/7
                </div>
                <div className="text-sm text-slate-600">
                  Консультации и экстренные вызовы
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}