import { ExternalLink, Phone, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRequestForm } from '../App';
import { SchemaMarkup, createServiceSchema } from '../utils/schema';
import { ElectricalHouseIcon, ElectricalApartmentIcon, ElectricalDocumentIcon, SmartHomeIcon } from './ElectricalIcons';
import SafeVideo from './SafeVideo';
import OptimizedImage from './OptimizedImage';

export default function Services() {
  const { openForm } = useRequestForm();

  const handleServiceRequest = (service: string) => {
    openForm(service);
  };

  const services = [
    {
      id: 'house',
      title: 'Электромонтаж частного дома',
      price: 'от 2 500 ₽/м²',
      description: 'Полный комплекс работ по электромонтажу в частных домах и коттеджах в СПб и ЛО',
      detailedDescription: 'Профессиональный электромонтаж частных домов в Санкт-Петербурге и в радиусе 130 км от города. Выполняем полный комплекс работ от проектирования до сдачи объекта.',
      features: [
        'Прокладка кабелей по СНиП',
        'Установка розеток и выключателей',
        'Монтаж электрощитов ABB, Schneider',
        'Подключение освещения LED',
        'Заземление и молниезащита',
        'Проект электроснабжения'
      ],
      video: 'https://i.imgur.com/y9VZehh.mp4',
      projectLink: 'https://drive.google.com/file/d/1V-mcweHkPcUJ4QH_46MBfeIF05PieoFG/view?usp=sharing',
      icon: ElectricalHouseIcon,
      gradient: 'from-green-500 to-emerald-600',
      serviceArea: 'Санкт-Петербург и +130 км от него',
      schema: createServiceSchema({
        name: 'Электромонтаж частного дома в СПб и ЛО',
        description: 'Полный комплекс электромонтажных работ в частных домах и коттеджах в Санкт-Петербурге и Ленинградской области включая прокладку кабелей, установку розеток и выключателей, монтаж электрощитов, подключение освещения, заземление и молниезащиту по ПУЭ',
        price: '2500',
        currency: 'RUB',
        unitText: 'за м²'
      })
    },
    {
      id: 'apartment',
      title: 'Электромонтаж квартиры',
      price: 'от 2 000 ₽/м²',
      description: 'Качественный электромонтаж в квартирах любой планировки в СПб',
      detailedDescription: 'Замена электропроводки в квартирах любой планировки. Работаем в новостройках и вторичном жилье в Санкт-Петербурге и в радиусе 130 км от города.',
      features: [
        'Замена проводки на ВВГнг-LS',
        'Установка современных розеток Legrand',
        'Монтаж люстр и светильников',
        'Подключение бытовой техники',
        'Установка автоматов защиты',
        'Штробление стен под проводку'
      ],
      video: 'https://i.imgur.com/cVkxKYu.mp4',
      projectLink: 'https://drive.google.com/file/d/1lPdIpTjlrjanUchpp4uzdwd9U-hNPZu9/view?usp=sharing',
      icon: ElectricalApartmentIcon,
      gradient: 'from-blue-500 to-cyan-600',
      serviceArea: 'Санкт-Петербург и +130 км от него',
      schema: createServiceSchema({
        name: 'Электромонтаж квартиры в СПб',
        description: 'Качественный электромонтаж в квартирах любой планировки в Санкт-Петербурге включая замену проводки, установку современных розеток, монтаж люстр и светильников, подключение бытовой техники, установку автоматов защиты',
        price: '2000',
        currency: 'RUB',
        unitText: 'за м²'
      })
    },
    {
      id: 'technical',
      title: 'Технические условия',
      price: 'от 25 000 ₽',
      description: 'Получение техусловий для подключения к электросетям Ленэнерго',
      detailedDescription: 'Полное сопровождение получения технических условий в Ленэнерго для подключения к электросетям. Помогаем с документооборотом и согласованиями в зоне обслуживания.',
      features: [
        'Подача заявки в Ленэнерго',
        'Согласование проекта электроснабжения',
        'Получение разрешений на подключение',
        'Подключение к сетям 380В/220В',
        'Ввод в эксплуатацию объекта',
        'Оформление актов разграничения'
      ],
      video: 'https://i.imgur.com/1RdLqjL.mp4',
      projectLink: 'https://drive.google.com/file/d/14cZ-wkU_hkWeWZWuqx-pQZhuL6A0bvtW/view?usp=sharing',
      icon: ElectricalDocumentIcon,
      gradient: 'from-purple-500 to-indigo-600',
      serviceArea: 'Санкт-Петербург и +130 км от него',
      schema: createServiceSchema({
        name: 'Технические условия для подключения к электросетям в СПб и ЛО',
        description: 'Получение технических условий для подключения к электросетям Ленэнерго включая подачу заявки в энергокомпанию, согласование проекта, получение разрешений, подключение к сетям и ввод в эксплуатацию',
        price: '25000',
        currency: 'RUB'
      })
    }
  ];

  const smartHomeSchema = createServiceSchema({
    name: 'Умный дом в СПб и ЛО',
    description: 'Современные системы автоматизации для комфортного и безопасного дома в Санкт-Петербурге включая систему освещения, климат-контроль, систему безопасности и управление техникой',
    price: '4000',
    currency: 'RUB',
    unitText: 'за м²'
  });

  return (
    <section id="services" className="section section-light">
      {/* Schema markup for all services */}
      {services.map(service => (
        <SchemaMarkup key={service.id} schema={service.schema} />
      ))}
      <SchemaMarkup schema={smartHomeSchema} />
      
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-bold mb-4 text-on-light"
          >
            Электромонтаж под ключ в Санкт-Петербурге
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-slate-600 max-w-3xl mx-auto"
          >
            Профессиональный электромонтаж с гарантией качества и соблюдением ПУЭ. 
            Работаем в Санкт-Петербурге и в радиусе 130 км от города.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {services.map((service, index) => (
            <motion.div 
              key={service.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              className="card-service group"
            >
              {/* Video Background */}
              <div className="relative rounded-2xl overflow-hidden mb-6 h-48">
                <SafeVideo
                  src={service.video}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full"
                  fallbackImage={`https://via.placeholder.com/600x400/10b981/ffffff?text=${encodeURIComponent(service.title)}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className={`bg-gradient-to-r ${service.gradient} text-white px-4 py-2 rounded-full text-sm font-semibold`}>
                    {service.price}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className={`bg-gradient-to-r ${service.gradient} rounded-full shadow-lg service-icon-container`}>
                    <service.icon className="text-white electrical-icon" />
                  </div>
                  <div className="service-content-container">
                    <h3 className="text-xl font-bold text-on-light mb-2">{service.title}</h3>
                    <p className="text-slate-600 text-sm mb-3">{service.description}</p>
                    <p className="text-xs text-slate-500">{service.detailedDescription}</p>
                  </div>
                </div>

                <ul className="space-y-2">
                  {service.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center space-x-2 text-sm text-slate-600">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Regional coverage */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs font-semibold text-slate-600 mb-1">Зона обслуживания:</div>
                  <div className="text-sm text-slate-700 font-medium">
                    {service.serviceArea}
                  </div>
                </div>

                <div className="flex flex-col space-y-3">
                  <motion.button
                    onClick={() => handleServiceRequest(service.title)}
                    className="phone-style-button w-full py-3 px-6 font-semibold"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <Phone className="h-4 w-4" />
                      <span>Заказать услугу</span>
                    </div>
                  </motion.button>

                  <motion.a
                    href={service.projectLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline w-full"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <ExternalLink className="h-4 w-4" />
                      <span>Посмотреть проект</span>
                    </div>
                  </motion.a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Smart Home Section */}
        <motion.div
          id="smart-home"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mt-16 card-dark relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-20">
            <OptimizedImage 
              src="https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=75" 
              alt="Электрик СПб - умный дом под ключ в Санкт-Петербурге" 
              className="w-full h-full object-cover"
              fallback="data:image/svg+xml,%3Csvg width='800' height='600' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='800' height='600' fill='%23374151'/%3E%3C/svg%3E"
              width={800}
              height={600}
              priority={false}
            />
          </div>
          
          <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="flex-shrink-0">
                  <SmartHomeIcon className="h-8 w-8 text-primary-on-dark electrical-icon" />
                </div>
                <h3 className="text-3xl font-bold text-on-dark">Умный дом в СПб</h3>
              </div>
              <p className="text-on-dark text-lg mb-4 opacity-90">
                Современные системы автоматизации для комфортного и безопасного дома в Санкт-Петербурге и ЛО
              </p>
              <p className="text-on-dark text-sm mb-6 opacity-80">
                Устанавливаем системы умного дома в квартирах и частных домах в Санкт-Петербурге 
                и в радиусе 130 км от города.
              </p>
              <div className="text-2xl font-bold mb-4 text-warning-on-dark">от 4 000 ₽/м²</div>
              <ul className="space-y-2 mb-6">
                <li className="flex items-center space-x-2 text-on-dark">
                  <div className="w-2 h-2 bg-primary-on-dark rounded-full"></div>
                  <span>Автоматизация освещения</span>
                </li>
                <li className="flex items-center space-x-2 text-on-dark">
                  <div className="w-2 h-2 bg-primary-on-dark rounded-full"></div>
                  <span>Климат-контроль</span>
                </li>
                <li className="flex items-center space-x-2 text-on-dark">
                  <div className="w-2 h-2 bg-primary-on-dark rounded-full"></div>
                  <span>Система безопасности</span>
                </li>
                <li className="flex items-center space-x-2 text-on-dark">
                  <div className="w-2 h-2 bg-primary-on-dark rounded-full"></div>
                  <span>Управление техникой</span>
                </li>
              </ul>
            </div>
            
            <div className="text-center">
              <motion.button
                onClick={() => handleServiceRequest('Умный дом')}
                className="phone-style-button py-4 px-8 font-semibold"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="flex items-center space-x-2">
                  <span>Узнать подробнее</span>
                  <ArrowRight className="h-5 w-5" />
                </div>
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Regional coverage info */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mt-12 card text-center"
        >
          <h3 className="text-2xl font-bold mb-4 text-on-light">Зона обслуживания</h3>
          <div className="max-w-2xl mx-auto">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-2xl shadow-lg">
              <p className="text-lg font-semibold mb-2">Санкт-Петербург и +130 км от него</p>
              <p className="text-sm opacity-90">
                Выполняем электромонтажные работы в Санкт-Петербурге и в радиусе 130 километров от города, 
                включая все районы Ленинградской области
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}