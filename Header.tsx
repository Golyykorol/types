import React, { useMemo, useState } from 'react';
import { Menu, X, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { updateHashEncoded } from '../utils/urlEncoder';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { settings } = useSiteSettings();
  const telHref = useMemo(() => `tel:${settings.phone.replace(/[^\d+]/g, '')}`, [settings.phone]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      // Обновляем хэш с кодированием кириллицы
      updateHashEncoded(id);
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b">
      <div className="container mx-auto px-4">
        {/* Top bar */}
        <div className="hidden md:flex items-center justify-between py-2 border-b border-gray-100">
          <div className="flex items-center space-x-6 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4" />
              <a href={telHref} className="hover:underline">{settings.phone}</a>
            </div>
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4" />
              <a href={`mailto:${settings.email}`} className="hover:underline">{settings.email}</a>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4" />
              <span>Санкт-Петербург и ЛО</span>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Пн-Сб: 9:00-18:00</span>
          </div>
        </div>

        {/* Main navigation */}
        <nav className="flex items-center justify-between py-3 md:py-4">
          <div 
            className="flex items-center space-x-2 cursor-pointer select-none"
            onClick={() => {
              // Отправляем кастомное событие для админ доступа
              console.log('🔧 Logo clicked, dispatching admin-logo-click event');
              window.dispatchEvent(new CustomEvent('admin-logo-click'));
            }}
          >
            <div className="bg-black rounded-lg p-1.5 md:p-2 transition-transform hover:scale-105">
              <span className="text-white font-bold text-base md:text-xl">SPB</span>
            </div>
            <div>
              <div className="font-bold text-sm md:text-lg">SPB ELECTRO</div>
              <div className="text-xs md:text-sm text-muted-foreground hidden min-[360px]:block">Электромонтаж под ключ</div>
            </div>
          </div>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => scrollToSection('calculator')}
              className="text-foreground hover:text-primary transition-colors font-semibold"
            >
              Калькулятор
            </button>
            <button 
              onClick={() => scrollToSection('services')}
              className="text-foreground hover:text-primary transition-colors"
            >
              Услуги
            </button>
            <button 
              onClick={() => scrollToSection('smart-home')}
              className="text-foreground hover:text-primary transition-colors"
            >
              Умные дома
            </button>
            <button 
              onClick={() => scrollToSection('about')}
              className="text-foreground hover:text-primary transition-colors"
            >
              О нас
            </button>
            <button 
              onClick={() => scrollToSection('portfolio')}
              className="text-foreground hover:text-primary transition-colors"
            >
              Портфолио
            </button>
            <button 
              onClick={() => scrollToSection('contacts')}
              className="text-foreground hover:text-primary transition-colors"
            >
              Контакты
            </button>
          </div>

          {/* Mobile menu button */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {isMenuOpen ? <X className="h-5 w-5 md:h-6 md:w-6" /> : <Menu className="h-5 w-5 md:h-6 md:w-6" />}
          </button>
        </nav>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t bg-white/95 backdrop-blur-md">
            <div className="flex flex-col space-y-2">
              <button 
                onClick={() => scrollToSection('calculator')}
                className="text-left text-foreground hover:text-primary transition-colors py-3 px-4 rounded-lg hover:bg-gray-50 font-semibold text-primary min-h-[48px] flex items-center text-base"
              >
                📱 Калькулятор цен
              </button>
              <button 
                onClick={() => scrollToSection('services')}
                className="text-left text-foreground hover:text-primary transition-colors py-3 px-4 rounded-lg hover:bg-gray-50 min-h-[48px] flex items-center text-base"
              >
                Услуги
              </button>
              <button 
                onClick={() => scrollToSection('about')}
                className="text-left text-foreground hover:text-primary transition-colors py-3 px-4 rounded-lg hover:bg-gray-50 min-h-[48px] flex items-center text-base"
              >
                О нас
              </button>
              <button 
                onClick={() => scrollToSection('portfolio')}
                className="text-left text-foreground hover:text-primary transition-colors py-3 px-4 rounded-lg hover:bg-gray-50 min-h-[48px] flex items-center text-base"
              >
                Портфолио
              </button>
              <button 
                onClick={() => scrollToSection('contacts')}
                className="text-left text-foreground hover:text-primary transition-colors py-3 px-4 rounded-lg hover:bg-gray-50 min-h-[48px] flex items-center text-base"
              >
                Контакты
              </button>
              <div className="border-t pt-4 mt-4">
                <a 
                  href={telHref}
                  className="flex items-center space-x-2 text-primary font-semibold py-3 px-4 bg-green-50 rounded-lg min-h-[48px]"
                >
                  <Phone className="h-4 w-4" />
                  <span>{settings.phone}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}