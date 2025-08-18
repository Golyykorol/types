import React, { useMemo } from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRequestForm } from '../App';
import { SchemaMarkup, contactSchema } from '../utils/schema';
import { useSiteSettings } from '../hooks/useSiteSettings';

export default function Contacts() {
  const { openForm } = useRequestForm();
  const { settings } = useSiteSettings();
  const telHref = useMemo(() => `tel:${settings.phone.replace(/[^\d+]/g, '')}`, [settings.phone]);

  const contactInfo = [
    {
      icon: Phone,
      title: 'Телефон',
      value: settings.phone,
      link: telHref
    },
    {
      icon: Mail,
      title: 'Email',
      value: settings.email,
      link: `mailto:${settings.email}`
    },
    {
      icon: MapPin,
      title: 'Адрес',
      value: 'Санкт-Петербург и Ленинградская область',
      link: null
    },
    {
      icon: Clock,
      title: 'Время работы',
      value: 'Пн-Сб: 9:00-18:00',
      link: null
    }
  ];

  // Local business contact schema (динамически с настройками)
  const localBusinessContactSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "SPB ELECTRO",
    "description": "Электромонтаж под ключ в Санкт-Петербурге и Ленинградской области",
    "telephone": settings.phone.replace(/[^\d+]/g, ''),
    "email": settings.email,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Санкт-Петербург",
      "addressRegion": "Ленинградская область",
      "addressCountry": "RU"
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
      ],
      "opens": "09:00",
      "closes": "18:00"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "59.9311",
      "longitude": "30.3609"
    },
    "priceRange": "$$",
    "paymentAccepted": "Cash, Card, Bank Transfer",
    "currenciesAccepted": "RUB"
  };

  // Service area schema
  const serviceAreaSchema = {
    "@context": "https://schema.org",
    "@type": "ServiceArea",
    "name": "Зона обслуживания SPB ELECTRO",
    "description": "Выполняем электромонтажные работы по всему Санкт-Петербургу и Ленинградской области",
    "serviceArea": [
      {
        "@type": "AdministrativeArea",
        "name": "Санкт-Петербург"
      },
      {
        "@type": "AdministrativeArea", 
        "name": "Ленинградская область"
      }
    ],
    "hoursAvailable": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday", 
        "Friday",
        "Saturday"
      ],
      "opens": "09:00",
      "closes": "18:00"
    }
  };

  return (
    <section id="contacts" className="py-20 bg-gradient-to-br from-slate-50 via-white to-green-50 relative overflow-hidden">
      <SchemaMarkup schema={contactSchema} />
      <SchemaMarkup schema={localBusinessContactSchema} />
      <SchemaMarkup schema={serviceAreaSchema} />
      
      {/* Декоративные элементы фона */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute top-20 right-20 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
      <div className="absolute top-40 left-20 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-20 left-1/2 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Заголовок секции */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-3 mb-6"
          >
            <div className="p-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-full shadow-lg">
              <Phone className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-green-600 to-blue-600 bg-clip-text text-transparent">
              Контакты электрика в СПб
            </h2>
          </motion.div>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed"
          >
            Мы всегда готовы ответить на ваши вопросы и помочь с выбором оптимального решения для вашего проекта
          </motion.p>
        </div>

        {/* Контактные карточки в ряд */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-16"
        >
          {contactInfo.map((item, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group relative"
            >
              {/* Карточка контакта */}
              <div className="new-contact-card bg-white/80 backdrop-blur-lg border border-white/20 rounded-2xl p-6 hover:bg-white/90 transition-all duration-500 shadow-lg hover:shadow-2xl hover:shadow-green-500/10 group-hover:-translate-y-2">
                {/* Градиентная полоска сверху */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-t-2xl"></div>
                
                {/* Иконка */}
                <div className="text-center mb-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <item.icon className="w-8 h-8 text-white" />
                  </div>
                </div>
                
                {/* Контент */}
                <div className="text-center">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors duration-300">
                    {item.title}
                  </h3>
                  {item.link ? (
                    <a 
                      href={item.link} 
                      className="text-gray-700 hover:text-green-600 transition-colors duration-300 font-medium text-sm break-all group-hover:text-green-600"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span className="text-gray-700 font-medium text-sm block group-hover:text-gray-900 transition-colors duration-300">
                      {item.value}
                    </span>
                  )}
                </div>
                
                {/* Декоративный элемент */}
                <div className="absolute -top-2 -right-2 w-4 h-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-ping"></div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Блок с консультацией и зоной обслуживания */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Бесплатная консультация */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="relative"
          >
            <div className="consultation-card bg-gradient-to-br from-green-500 via-green-600 to-blue-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
              {/* Декоративные элементы */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-20 translate-x-20"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-white/20 rounded-full">
                    <MessageCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold">Бесплатная консультация</h3>
                </div>
                
                <p className="text-white/90 mb-6 text-lg leading-relaxed">
                  Получите профессиональную консультацию по вашему проекту. 
                  Наши специалисты ответят на все вопросы и помогут выбрать оптимальное решение.
                </p>
                
                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-white/90">Выезд специалиста на объект</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-white/90">Составление сметы</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-white/90">Рекомендации по материалам</span>
                  </div>
                </div>
                
                <motion.button 
                  onClick={() => openForm('Консультация')}
                  className="w-full bg-white text-green-600 font-bold py-4 px-6 rounded-xl hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-3 group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <MessageCircle className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Получить консультацию</span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Зона обслуживания */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="space-y-6"
          >
            {/* Карточка карты */}
            <div className="service-area-card bg-white/80 backdrop-blur-lg border border-white/20 rounded-3xl p-8 shadow-lg hover:shadow-xl transition-all duration-500">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full shadow-lg mb-4">
                  <MapPin className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Санкт-Петербург и ЛО</h3>
                <p className="text-gray-600">
                  Выполняем работы по всему Санкт-Петербургу<br />
                  и Ленинградской области
                </p>
              </div>
              
              {/* Градиентная карта-заглушка */}
              <div className="h-48 bg-gradient-to-br from-blue-100 via-green-100 to-purple-100 rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-pattern opacity-20"></div>
                <div className="relative z-10 text-center">
                  <MapPin className="w-12 h-12 text-blue-500 mx-auto mb-2" />
                  <p className="text-blue-600 font-medium">Зона покрытия услуг</p>
                </div>
              </div>
            </div>
            
            {/* Карточка выезда */}
            <div className="visit-card bg-gradient-to-br from-emerald-50 to-green-100 border border-green-200 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-green-500 rounded-full">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <h4 className="text-lg font-bold text-green-800">Выезд на объект</h4>
              </div>
              
              <p className="text-green-700 mb-4">
                Наши специалисты выезжают на объект для оценки работ и консультации
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                  <span className="text-green-800 font-medium">В пределах КАД — бесплатно</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                  <span className="text-green-800 font-medium">До 50 км от КАД — 500 ₽</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                  <span className="text-green-800 font-medium">Свыше 50 км — по договоренности</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}