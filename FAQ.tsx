import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SchemaMarkup, createFAQSchema } from '../utils/schema';
import { supabase } from '../utils/supabase/client';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  order_index: number;
}

export default function FAQ() {
  const [openItems, setOpenItems] = useState<number[]>([]);
  const [faqData, setFaqData] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Загрузка FAQ из базы данных
  useEffect(() => {
    const loadFAQs = async () => {
      try {
        // Сначала пробуем загрузить из localStorage (данные из админки)
        const localAdminData = localStorage.getItem('spb_electro_faq_admin');
        if (localAdminData) {
          const parsedData = JSON.parse(localAdminData);
          const activeFaqs = parsedData.filter((item: any) => item.is_active !== false);
          if (activeFaqs.length > 0) {
            setFaqData(activeFaqs);
            setLoading(false);
            return;
          }
        }

        // Если localStorage пуст, пробуем загрузить из Supabase
        const { data, error } = await supabase
          .from('faq')
          .select('id, question, answer, order_index')
          .eq('is_active', true)
          .order('order_index', { ascending: true });

        if (error) throw error;

        // Если данные есть в базе - используем их
        if (data && data.length > 0) {
          setFaqData(data);
        } else {
          // Fallback на статические данные
          setFaqData(staticFaqData);
        }
      } catch (error) {
        console.error('Ошибка загрузки FAQ:', error);
        
        // При ошибке сначала пробуем localStorage
        const localAdminData = localStorage.getItem('spb_electro_faq_admin');
        if (localAdminData) {
          const parsedData = JSON.parse(localAdminData);
          const activeFaqs = parsedData.filter((item: any) => item.is_active !== false);
          if (activeFaqs.length > 0) {
            setFaqData(activeFaqs);
            setLoading(false);
            return;
          }
        }
        
        // Если и localStorage пуст - используем статические данные
        setFaqData(staticFaqData);
      } finally {
        setLoading(false);
      }
    };

    loadFAQs();
  }, []);

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  // Статические данные как fallback
  const staticFaqData = [
    {
      id: '1',
      question: "Сколько стоит электрика в частном доме в СПб?",
      answer: "Стоимость электрики в частном доме в Санкт-Петербурге начинается от 2500 рублей за м² за работы. Для дома площадью 100 м² работы обойдутся от 250 000 рублей. Цена зависит от сложности проекта, количества электроточек, этажности дома и используемых материалов. Дополнительно материалы составляют 40-60% от стоимости работ.",
      order_index: 1
    },
    {
      id: '2',
      question: "Что входит в электрику в частном доме под ключ?",
      answer: "Электрика в частном доме под ключ включает: разработку проекта электроснабжения, разводку электрики по всему дому, монтаж электрики (установку розеток, выключателей, светильников), установку и подключение электрощита, прокладку кабелей, заземление, подключение к внешним сетям, пуско-наладочные работы и сдачу объекта с документацией.",
      order_index: 2
    },
    {
      id: '3',
      question: "Сколько стоит монтаж электрики в частном доме?",
      answer: "Монтаж электрики в частном доме стоит от 2500 ₽/м² в Санкт-Петербурге. Цена включает прокладку кабелей, установку розеток и выключателей, монтаж электрощита, подключение освещения. Для дома 150 м² монтаж обойдется от 375 000 рублей. Сложные проекты с теплыми полами и умным домом - от 4000 ₽/м².",
      order_index: 3
    },
    {
      id: '4',
      question: "Сколько стоит разводка электрики в частном доме?",
      answer: "Разводка электрики в частном доме - основная часть электромонтажных работ, составляет около 60% от общей стоимости. При цене 2500 ₽/м² разводка обходится примерно в 1500 ₽/м². Включает штробление стен, прокладку кабелей, установку распределительных коробок, подводку к электроточкам.",
      order_index: 4
    },
    {
      id: '5',
      question: "Нужен ли проект электрики в частном доме?",
      answer: "Проект электрики в частном доме обязателен для подключения к электросетям и получения разрешений. Стоимость проекта электроснабжения от 15 000 рублей. Проект включает схему электрики в частном доме, расчет нагрузок, спецификацию оборудования, план размещения электроточек. Без проекта невозможно получить техусловия от Ленэнерго.",
      order_index: 5
    },
    {
      id: '6',
      question: "Какие документы нужны для подключения к электросетям в СПб?",
      answer: "Для подключения к электросетям в Санкт-Петербурге необходимы: технические условия от Ленэнерго, проект электроснабжения, разрешение на подключение, акт разграничения балансовой принадлежности. Мы поможем собрать все документы и пройти процедуру подключения к электросетям.",
      order_index: 6
    },
    {
      id: '7',
      question: "Можно ли сделать электрику в частном доме своими руками?",
      answer: "Электрику своими руками в частном доме делать не рекомендуется по соображениям безопасности и требованиям законодательства. Электромонтажные работы должны выполнять специалисты с допусками. Самостоятельно можно провести только подготовительные работы: штробление, прокладку кабель-каналов. Подключение к сетям обязательно делают лицензированные электрики.",
      order_index: 7
    },
    {
      id: '8',
      question: "Сколько времени занимает электромонтаж в частном доме?",
      answer: "Электромонтаж в частном доме занимает от 7 до 21 дня в зависимости от площади и сложности. Дом 100 м² - 7-10 дней, 200 м² - 14-18 дней, сложные проекты с умным домом - до 30 дней. Время включает разводку электрики, монтаж оборудования, подключение и пуско-наладочные работы.",
      order_index: 8
    },
    {
      id: '9',
      question: "Что включает черновая электрика в частном доме?",
      answer: "Черновая электрика в частном доме включает: прокладку основных магистральных кабелей, установку электрощита, монтаж распределительных коробок, прокладку кабелей к будущим розеткам и выключателям, подготовку мест под электроточки. Выполняется до отделочных работ, стоимость составляет 70% от общих электромонтажных работ.",
      order_index: 9
    },
    {
      id: '10',
      question: "Какую гарантию вы даете на электромонтажные работы?",
      answer: "Мы предоставляем гарантию 5 лет на все электромонтажные работы в Санкт-Петербурге и Ленинградской области. Гарантия распространяется на качество монтажа, соединений, установку оборудования. На используемые материалы действует гарантия производителя. Выполняем бесплатное гарантийное обслуживание.",
      order_index: 10
    },
    {
      id: '11',
      question: "Работаете ли вы в Ленинградской области?",
      answer: "Да, мы выполняем электромонтаж по всей Ленинградской области: Всеволожский район, Гатчинский район, Тосненский район, Кингисеппский район, Лужский район и другие. Выезд в пределах 50 км от КАД - 500 рублей, свыше 50 км - по договоренности.",
      order_index: 11
    },
    {
      id: '12',
      question: "Сколько стоит провести электрику в частном доме в полу?",
      answer: "Электрика в частном доме в полу (теплые полы) стоит дополнительно 800-1200 ₽/м² площади пола. Включает прокладку нагревательного кабеля, установку терморегуляторов, подключение к щиту. Для дома 100 м² дополнительно 80-120 тысяч рублей. Требует специального проекта и увеличенной мощности подключения.",
      order_index: 12
    }
  ];

  const faqSchema = createFAQSchema(faqData.map(item => ({ 
    question: item.question, 
    answer: item.answer 
  })));

  return (
    <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
      <SchemaMarkup schema={faqSchema} />
      
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-bold mb-4"
          >
            Часто задаваемые вопросы
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Ответы на популярные вопросы об электрике в частном доме, ценах и электромонтаже в СПб и ЛО
          </motion.p>
        </div>

        <div className="max-w-4xl mx-auto">
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="mt-2 text-gray-600">Загрузка вопросов...</p>
            </div>
          ) : faqData.length === 0 ? (
            <div className="text-center py-8 text-gray-600">
              <HelpCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>Вопросы временно недоступны</p>
            </div>
          ) : (
            faqData.map((item, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="mb-4"
            >
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className="flex items-center space-x-4">
                    <div className="bg-gradient-to-r from-primary to-blue-600 rounded-full p-2">
                      <HelpCircle className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">{item.question}</h3>
                  </div>
                  <motion.div
                    animate={{ rotate: openItems.includes(index) ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  </motion.div>
                </button>
                
                <AnimatePresence>
                  {openItems.includes(index) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pl-16">
                        <p className="text-muted-foreground leading-relaxed">{item.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )))}
        </div>

        {/* SEO блок с ключевыми запросами */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mt-16 bg-white rounded-3xl p-8 shadow-lg"
        >
          <h3 className="text-2xl font-bold mb-6 text-center">Популярные запросы по электрике в частном доме</h3>
          <div className="grid md:grid-cols-3 gap-6 text-sm">
            <div>
              <h4 className="font-semibold text-primary mb-3">Стоимость и цены:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Электрика в частном доме цена</li>
                <li>• Стоимость электрики в частном доме</li>
                <li>• Сколько стоит электрика в частном доме</li>
                <li>• Монтаж электрики в частном доме цена</li>
                <li>• Электрика в частном доме под ключ цена</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-primary mb-3">Виды работ:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Разводка электрики в частном доме</li>
                <li>• Монтаж электрики в частном доме</li>
                <li>• Проект электрики в частном доме</li>
                <li>• Схема электрики в частном доме</li>
                <li>• Проводка электрики в частном доме</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-primary mb-3">Специальные услуги:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Электрика в частном доме в полу</li>
                <li>• Черновая электрика в частном доме</li>
                <li>• Подключение электрики в частном доме</li>
                <li>• Электрик в частный дом СПб</li>
                <li>• Проектирование электрики в частном доме</li>
              </ul>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mt-12"
        >
          <div className="bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-6 text-white max-w-2xl mx-auto">
            <h3 className="text-xl font-semibold mb-3">Не нашли ответ на свой вопрос?</h3>
            <p className="mb-4">Наши специалисты проконсультируют вас по любым вопросам электромонтажа</p>
            <a 
              href="tel:+79992214426"
              className="bg-white text-primary px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors inline-flex items-center space-x-2"
            >
              <HelpCircle className="h-5 w-5" />
              <span>Задать вопрос</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}