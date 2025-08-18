import React from 'react';

// Иконка дома с электрической системой
export const ElectricalHouseIcon = ({ className = "h-6 w-6" }: { className?: string }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2"
    style={{ display: 'block' }}
  >
    {/* Основа дома */}
    <path d="M3 21h18"/>
    <path d="M5 21V7l7-4 7 4v14"/>
    <path d="M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6"/>
    
    {/* Электрические элементы */}
    {/* Розетка */}
    <circle cx="7" cy="12" r="0.8" fill="currentColor"/>
    <circle cx="6.5" cy="11.5" r="0.2" fill="white"/>
    <circle cx="7.5" cy="12.5" r="0.2" fill="white"/>
    
    {/* Выключатель */}
    <rect x="16" y="11" width="1.5" height="2" rx="0.3" fill="currentColor"/>
    
    {/* Молния (электричество) */}
    <path d="M11 6L9 9h2l-1 3" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    
    {/* Проводка */}
    <path d="M8 16 Q10 15 12 16 Q14 17 16 16" stroke="currentColor" strokeWidth="1" fill="none" strokeDasharray="2,1"/>
  </svg>
);

// Иконка квартиры с электрической системой
export const ElectricalApartmentIcon = ({ className = "h-6 w-6" }: { className?: string }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2"
    style={{ display: 'block' }}
  >
    {/* Здание */}
    <rect x="4" y="2" width="16" height="20" rx="1"/>
    <path d="M9 22V12h6v10"/>
    
    {/* Окна с подсветкой */}
    <rect x="6" y="4" width="2" height="2" fill="currentColor" opacity="0.3"/>
    <rect x="16" y="4" width="2" height="2" fill="currentColor" opacity="0.3"/>
    <rect x="6" y="8" width="2" height="2" fill="currentColor" opacity="0.3"/>
    <rect x="16" y="8" width="2" height="2" fill="currentColor" opacity="0.3"/>
    
    {/* Электрощит */}
    <rect x="11" y="6" width="2" height="3" rx="0.2" fill="currentColor"/>
    <line x1="11.5" y1="7" x2="11.5" y2="8" stroke="white" strokeWidth="0.5"/>
    <line x1="12.5" y1="7" x2="12.5" y2="8" stroke="white" strokeWidth="0.5"/>
    
    {/* Молния */}
    <path d="M12 2L10 5h2l-1 2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    
    {/* Кабельные линии */}
    <path d="M4 12 Q8 11 12 12 Q16 13 20 12" stroke="currentColor" strokeWidth="1" fill="none" strokeDasharray="1,1"/>
    <path d="M4 16 Q8 15 12 16 Q16 17 20 16" stroke="currentColor" strokeWidth="1" fill="none" strokeDasharray="1,1"/>
  </svg>
);

// Иконка технических условий с электрическими схемами
export const ElectricalDocumentIcon = ({ className = "h-6 w-6" }: { className?: string }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2"
    style={{ display: 'block' }}
  >
    {/* Документ */}
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <path d="M14 2v6h6"/>
    
    {/* Электрическая схема */}
    {/* Резистор */}
    <rect x="7" y="10" width="3" height="1" fill="none" stroke="currentColor" strokeWidth="1"/>
    <path d="M7 10.5L6 10.5M10 10.5L11 10.5" stroke="currentColor" strokeWidth="1"/>
    
    {/* Конденсатор */}
    <line x1="13" y1="9" x2="13" y2="12" stroke="currentColor" strokeWidth="1"/>
    <line x1="14" y1="9" x2="14" y2="12" stroke="currentColor" strokeWidth="1"/>
    <line x1="12" y1="10.5" x2="13" y2="10.5" stroke="currentColor" strokeWidth="1"/>
    <line x1="14" y1="10.5" x2="15" y2="10.5" stroke="currentColor" strokeWidth="1"/>
    
    {/* Заземление */}
    <line x1="8.5" y1="13" x2="8.5" y2="16" stroke="currentColor" strokeWidth="1"/>
    <line x1="7" y1="16" x2="10" y2="16" stroke="currentColor" strokeWidth="1"/>
    <line x1="7.5" y1="16.5" x2="9.5" y2="16.5" stroke="currentColor" strokeWidth="1"/>
    <line x1="8" y1="17" x2="9" y2="17" stroke="currentColor" strokeWidth="1"/>
    
    {/* Молния как символ электричества */}
    <path d="M16 6L14.5 8h1l-0.5 1.5" stroke="currentColor" strokeWidth="1" fill="none"/>
    
    {/* Соединительные линии */}
    <path d="M6 10.5 Q8 9 11 10.5" stroke="currentColor" strokeWidth="0.8" fill="none"/>
    <path d="M11 10.5 Q13 12 15 10.5" stroke="currentColor" strokeWidth="0.8" fill="none"/>
  </svg>
);

// Иконка умного дома с автоматизацией
export const SmartHomeIcon = ({ className = "h-6 w-6" }: { className?: string }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2"
    style={{ display: 'block' }}
  >
    {/* Основа дома */}
    <path d="M3 21h18"/>
    <path d="M5 21V7l7-4 7 4v14"/>
    <path d="M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6"/>
    
    {/* Мозг/процессор в центре */}
    <circle cx="12" cy="12" r="2" fill="none" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M11 11h2M11 13h2" stroke="currentColor" strokeWidth="1"/>
    
    {/* Сигналы WiFi */}
    <path d="M8 8 Q10 6 12 8" stroke="currentColor" strokeWidth="1" fill="none"/>
    <path d="M9 9 Q10.5 8 12 9" stroke="currentColor" strokeWidth="1" fill="none"/>
    
    {/* Датчики */}
    <circle cx="7" cy="15" r="1" fill="currentColor" opacity="0.7"/>
    <circle cx="17" cy="15" r="1" fill="currentColor" opacity="0.7"/>
    
    {/* Соединения */}
    <path d="M10 12L7 15M14 12L17 15" stroke="currentColor" strokeWidth="1" strokeDasharray="2,2" opacity="0.6"/>
    
    {/* Антенна на крыше */}
    <line x1="12" y1="3" x2="12" y2="1" stroke="currentColor" strokeWidth="1"/>
    <circle cx="12" cy="1" r="0.5" fill="currentColor"/>
  </svg>
);