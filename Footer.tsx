import React, { useMemo } from 'react';
import { Phone, Mail, MapPin, Zap } from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteSettings';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { settings } = useSiteSettings();
  const telHref = useMemo(() => `tel:${settings.phone.replace(/[^\d+]/g, '')}`, [settings.phone]);

  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="bg-primary rounded-lg p-2">
                <img src="/icon-192.png" alt="SPB ELECTRO" className="h-8 w-8" />
              </div>
              <div>
                <div className="font-bold text-xl">SPB ELECTRO</div>
                <div className="text-sm text-gray-400">Электромонтаж под ключ</div>
              </div>
            </div>
            <p className="text-gray-400 text-sm">
              Профессиональный электромонтаж в Санкт-Петербурге и Ленинградской области. 
              Качество, надежность, гарантия.
            </p>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Услуги</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>Электромонтаж частных домов</li>
              <li>Электромонтаж квартир</li>
              <li>Технические условия</li>
              <li>Умные дома</li>
              <li>Консультации</li>
            </ul>
          </div>

          {/* Contacts */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Контакты</h3>
            <div className="space-y-3 text-sm">
              <a className="flex items-center space-x-2 hover:underline" href={telHref}>
                <Phone className="h-4 w-4 text-primary" />
                <span>{settings.phone}</span>
              </a>
              <a className="flex items-center space-x-2 hover:underline" href={`mailto:${settings.email}`}>
                <Mail className="h-4 w-4 text-primary" />
                <span>{settings.email}</span>
              </a>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-primary" />
                <span>Санкт-Петербург и ЛО</span>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Информация</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>Лицензии и сертификаты</li>
              <li>Гарантия 5 лет</li>
              <li>Работаем Пн-Сб: 9:00-18:00</li>
              <li>Бесплатная консультация</li>
              <li>Выезд специалиста</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {currentYear} SPB ELECTRO. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}