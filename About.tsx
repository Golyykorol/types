import React from 'react';
import { CheckCircle, Users, Award, Shield, Clock, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { SchemaMarkup, workProcessSchema } from '../utils/schema';

export default function About() {
  const steps = [
    {
      number: 1,
      title: 'Консультация',
      description: 'Бесплатная консультация и выезд специалиста на объект'
    },
    {
      number: 2,
      title: 'Проектирование',
      description: 'Разработка проекта электроснабжения с учетом всех требований'
    },
    {
      number: 3,
      title: 'Согласование',
      description: 'Согласование проекта с контролирующими органами'
    },
    {
      number: 4,
      title: 'Закупка материалов',
      description: 'Подбор и закупка качественных материалов и оборудования'
    },
    {
      number: 5,
      title: 'Монтажные работы',
      description: 'Выполнение электромонтажных работ согласно проекту'
    },
    {
      number: 6,
      title: 'Пуско-наладка',
      description: 'Настройка и тестирование всех систем электроснабжения'
    },
    {
      number: 7,
      title: 'Испытания',
      description: 'Проведение необходимых испытаний и измерений'
    },
    {
      number: 8,
      title: 'Сдача объекта',
      description: 'Оформление документации и сдача объекта заказчику'
    },
    {
      number: 9,
      title: 'Гарантийное обслуживание',
      description: 'Предоставление гарантии и послегарантийное обслуживание'
    }
  ];

  const stats = [
    { icon: Users, label: 'Довольных клиентов', value: '50+' },
    { icon: Award, label: 'Лет опыта', value: '5+' },
    { icon: CheckCircle, label: 'Выполненных проектов', value: '55+' },
    { icon: Star, label: 'Средняя оценка', value: '4.9' }
  ];

  // Organization schema
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "SPB ELECTRO",
    "url": "https://spbelectro.ru",
    "description": "Профессиональный электромонтаж в Санкт-Петербурге и Ленинградской области",
    "foundingDate": "2019",
    "numberOfEmployees": "10",
    "knowsAbout": [
      "Электромонтаж",
      "Электрические работы",
      "Умный дом",
      "Техническое обслуживание"
    ],
    "hasCredential": [
      {
        "@type": "EducationalOccupationalCredential",
        "name": "Лицензия на электромонтажные работы"
      },
      {
        "@type": "EducationalOccupationalCredential", 
        "name": "Сертификат соответствия"
      }
    ],
    "award": "Лучший электромонтажник Санкт-Петербурга 2023",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "50",
      "bestRating": "5"
    }
  };

  return (
    <section id="about" className="py-20 bg-white">
      <SchemaMarkup schema={workProcessSchema} />
      <SchemaMarkup schema={organizationSchema} />
      
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-bold mb-4"
          >
            О компании SPB ELECTRO
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Наш отлаженный процесс работы гарантирует качественный результат в срок
          </motion.p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {steps.map((step, index) => (
            <motion.div 
              key={step.number}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 h-full border border-blue-100">
                <div className="flex items-center mb-4">
                  <div className="bg-gradient-to-r from-primary to-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg">
                    {step.number}
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="grid md:grid-cols-4 gap-8 bg-gradient-to-r from-gray-50 to-blue-50 rounded-3xl p-8"
        >
          {stats.map((stat, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <stat.icon className="h-8 w-8 text-primary mx-auto mb-4" />
                <div className="text-3xl font-bold text-foreground mb-2">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Why Choose Us */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mt-16 text-center"
        >
          <h3 className="text-3xl font-bold mb-8">Почему выбирают нас</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <Shield className="h-12 w-12 text-primary mx-auto" />
              <h4 className="text-xl font-semibold">Надежность</h4>
              <p className="text-muted-foreground">Используем только качественные материалы и проверенные технологии</p>
            </div>
            <div className="space-y-4">
              <Clock className="h-12 w-12 text-primary mx-auto" />
              <h4 className="text-xl font-semibold">Оперативность</h4>
              <p className="text-muted-foreground">Соблюдаем сроки и выполняем работы в установленное время</p>
            </div>
            <div className="space-y-4">
              <Award className="h-12 w-12 text-primary mx-auto" />
              <h4 className="text-xl font-semibold">Профессионализм</h4>
              <p className="text-muted-foreground">Команда опытных специалистов с необходимыми сертификатами</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}