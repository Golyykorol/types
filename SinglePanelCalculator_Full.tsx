import React, { useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Checkbox } from './ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import HouseWorks, { HouseWorkDetail } from './calculator-steps/HouseWorks';
import ApartmentWorks from './calculator-steps/ApartmentWorks';
import { MaterialIcon } from './MaterialIcons';
import { useCalculatorConfig } from '../utils/configService';
import { NewConfigAdapter } from '../utils/newConfigAdapter';
import type { CalculatorData } from '../types/calculator-config';
import { calcModules } from '../utils/modulesCalculator';
import type { CalcInput as ModulesCalcInput, Package as ModulesPackage } from '../types/modules-calculator';
import { calcAssemblyFromModules, formatRub, formatAssemblyDescription } from '../utils/assemblyCalculator';
import type { PricesConfig } from '../types/assembly-calculator';
import { DEFAULT_PRICES_CONFIG } from '../types/assembly-calculator';
import { 
  Home, 
  Building2, 
  Calculator,
  Zap,
  Hammer,
  Package,
  CheckCircle,
  Star,
  Crown,
  Download,
  Mail,
  FileText,
  Info,
  RefreshCw,
  Wifi,
  WifiOff
} from 'lucide-react';
import { downloadQuotePDFFromHTML, downloadQuotePDF } from '../utils/pdfGenerator';
import { useSiteSettings } from '../hooks/useSiteSettings';

import { isMobileDevice } from '../utils/mobileCompatibility';
import { mobileDebounce, mobilePerformanceManager } from '../utils/mobilePerformance';
import { useSwipeNavigation, usePullToRefresh, PullToRefreshIndicator } from '../hooks/useMobileGestures';
import { MobileCard, MobileButton, MobileInput, MobileLabel, MobileGrid, MobileStickyHeader } from './ui/mobile-optimized';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { toast } from 'sonner';

// CalculatorData импортируется из configAdapter

// Дефолтная конфигурация для fallback
const DEFAULT_CONFIG = {
  version: "2.0.0",
  timestamp: new Date().toISOString(),
  k_type: { apartment: 1.0, house: 1.3 },
  k_route: { floor: 0.75, ceiling: 1.0 },
  k_cable_per_m2: {
    basic: { "0-50": 6.5, "51-100": 7.0, "101-200": 7.5, "201-300": 8.0, "301+": 8.5 },
    optimal: { "0-50": 7.5, "51-100": 8.0, "101-200": 8.5, "201-300": 9.0, "301+": 9.5 },
    premium: { "0-50": 8.5, "51-100": 9.0, "101-200": 9.5, "201-300": 10.0, "301+": 10.5 },
    smart_wb: { "0-50": 9.5, "51-100": 10.0, "101-200": 10.5, "201-300": 11.0, "301+": 11.5 }
  },
  alpha_sht_from_cable: {
    basic: {
      apartment: { gas: 0.5, brick: 0.7, mono: 0.8 },
      house: { gas: 0.6, brick: 0.8, mono: 0.9 }
    },
    optimal: {
      apartment: { gas: 0.6, brick: 0.9, mono: 1.0 },
      house: { gas: 0.7, brick: 1.0, mono: 1.1 }
    },
    premium: {
      apartment: { gas: 0.7, brick: 1.1, mono: 1.2 },
      house: { gas: 0.8, brick: 1.2, mono: 1.3 }
    },
    smart_wb: {
      apartment: { gas: 0.8, brick: 1.3, mono: 1.4 },
      house: { gas: 0.9, brick: 1.4, mono: 1.5 }
    }
  },
  k_outlets_per_m2: {
    basic: { apartment: 0.3, house: 0.35 },
    optimal: { apartment: 0.4, house: 0.45 },
    premium: { apartment: 0.5, house: 0.55 },
    smart_wb: { apartment: 0.6, house: 0.65 }
  },
  k_modules_per_m2: {
    basic: { apartment: 0.3, house: 0.4 },
    optimal: { apartment: 0.4, house: 0.5 },
    premium: { apartment: 0.5, house: 0.6 },
    smart_wb: { apartment: 0.6, house: 0.7 }
  },
  M_allowed: [12, 24, 36, 48, 72, 96, 120, 144, 160, 180, 200, 215, 240],
  price_cable_per_m: 165,
  labor_cable_per_m: 50,
  price_sht_per_m: { gas: 180, brick: 420, mono: 580 },
  price_box_drill: { gas: 280, brick: 350, mono: 450 },
  diamond_disc_price: 650,
  discs_gas_fixed: 1,
  discs_brick_pairs_per_100m: 2,
  discs_mono_pairs_per_50m: 1,
  crown_68_price: 950,
  holes_per_crown: { gas: 25, brick: 15, mono: 8 },
  crown_cap_for_gas_brick: 2,
  bur6_price: 280,
  bur6_qty: 3,
  panel_price_by_M: {
    "12": 12000, "24": 15000, "36": 18000, "48": 22000,
    "72": 28000, "96": 35000, "120": 42000, "144": 48000,
    "160": 52000, "180": 58000, "200": 65000, "215": 70000, "240": 75000
  },
  niche_price_by_M: {
    gas: { // газобетон - легче резать
      "12": 2500, "24": 3000, "36": 3500, "48": 4000,
      "72": 5000, "96": 6000, "120": 7000, "144": 8000,
      "160": 8500, "180": 9500, "200": 10500, "215": 11000, "240": 12000
    },
    brick: { // кирпич - средней сложности
      "12": 3500, "24": 4500, "36": 5500, "48": 6500,
      "72": 8000, "96": 9500, "120": 11000, "144": 12500,
      "160": 13500, "180": 15000, "200": 16500, "215": 17500, "240": 19000
    },
    mono: { // монолит - самое сложное
      "12": 5000, "24": 6500, "36": 8000, "48": 9500,
      "72": 12000, "96": 14500, "120": 17000, "144": 19500,
      "160": 21000, "180": 23500, "200": 26000, "215": 27500, "240": 30000
    }
  },
  // Сборка щита (по умолчанию)
  assembly_rate_per_module: 650,
  assembly_min_fee: 0
};

const CONFIG = {
  bounds: { area_min: 30, area_max: 1000 },
  
  // MVP расчет по ТЗ
  mvp: {
    // Коэффициент для дома (финальный множитель)
    k_type: { house: 1.3, apartment: 1.0 },
    
    // Коэффициенты кабеля по пакетам
    k_cable: {
      basic: 0.85,
      optimal: 1.00,
      premium: 1.15,
      smart_wb: 1.15
    },
    
    // Коэффициенты прокладки
    k_route: {
      floor: 0.80,
      ceiling: 1.00
    },
    
    // Коэффициенты штробы (alpha) по пакетам и материалам
    alpha: {
      basic: { gasobeton: 0.6, brick: 0.8, monolith: 0.9 },
      optimal: { gasobeton: 0.7, brick: 1.0, monolith: 1.1 },
      premium: { gasobeton: 0.8, brick: 1.2, monolith: 1.3 },
      smart_wb: { gasobeton: 0.9, brick: 1.4, monolith: 1.5 }
    },
    
    // Базовые нормативы
    base_cable_per_m2: 8.0, // базовая длина кабеля на м²
    socket_per_m2: 0.4,     // подрозетников по норме
    
    // Цены расходников (заглушки)
    consumables: {
      coronka: 1,     // 1 коронка на проект
      disk_brick: 2,  // 2 диска для кирпича
      bur_fix: 3      // 3 бура фикс
    }
  },
  
  materials: {
    gasobeton: { title: "Газобетон", price_per_m: 100, price_drilling: 50, color: "#9ca3af" },
    brick: { title: "Кирпич/Арболит", price_per_m: 400, price_drilling: 80, color: "#dc2626", recommended: true },
    monolith: { title: "Монолит", price_per_m: 550, price_drilling: 120, color: "#374151" }
  },
  
  tariffs: {
    basic: { 
      title: "Базовый", 
      color: "#6b7280", 
      price_info: "1400-1800 ₽/м²",
      description: "Для тех, кому нужен обязательный «минимум» без лишнего.",
      features: [
        "Основные силовые линии и освещение по ПУЭ",
        "Отдельные линии на кухню и санузлы",
        "Щит без автоматики: автоматы + УЗО 30 мА по влажным зонам",
        "Стандартные подрозетники, штроба/бурение"
      ]
    },
    optimal: { 
      title: "Оптимальный", 
      color: "#22c55e", 
      recommended: true, 
      price_info: "1900-2500 ₽/м²",
      description: "Комфорт на каждый день, продуманная эргономика.",
      features: [
        "Больше независимых групп: свет/розетки/кухня/санузлы/крупная техника",
        "Отдельные линии: варочная, духовой, ПММ, кондиционеры",
        "Реле контроля напряжения + УЗИП T2 (защита техники)",
        "Щит 72–144 модулей с запасом",
        "Закладные под интернет/ТВ, фото скрытых работ, исполнительная документация"
      ]
    },
    premium: { 
      title: "Премиум", 
      color: "#f59e0b", 
      price_info: "2600-3500 ₽/м²",
      description: "Максимум комфорта, эстетики и запаса на будущее.",
      features: [
        "Трёхфазный ввод, расчёт нагрузок, селективная защита",
        "заземление (TT/TN-C-S), уравнивание потенциалов",
        "УЗИП T1+T2, измерения контура заземления",
        "Подготовка под резерв: ИБП/генератор/АВР",
        "Уличные линии (ворота, терраса, хозблок), тепловизионный контроль щита"
      ]
    },
    smart_wb: { 
      title: "Умный дом (WB)", 
      color: "#8b5cf6", 
      price_info: "от 4000 ₽/м²",
      description: "Интеллектуальная система управления на базе Wiren Board.",
      features: [
        "Проводной умный дом на базе Wiren Board",
        "Сценарии, датчики, управление освещением",
        "Интеграция в электрощит (Smart Shield)",
        "Подготовка слаботочных линий под WB",
        "Сценарии света, диммирование, управление шторами",
        "Погодозависимое управление котельной и тёплыми полами",
        "Датчики протечек/дыма/движения с автоматическими сценариями",
        "Контроллер Wiren Board /Zigbee, интеграция с Алисой и Home Assistant",
        "Панели/приложение, удалённый доступ, журнал событий"
      ]
    }
  },
  
  // Базовые цены работ и материалов
  prices: {
    cable_per_m: 150,        // цена кабеля за метр
    shtroba_per_m: 200,      // цена штробления за метр
    socket_drilling: 300,    // сверление подрозетника
    panel_install: 15000,    // сборка щита
    panel_recess: 4500,      // вырезка ниши для встраиваемого щита
    consumables_base: 2000   // базовая стоимость расходников
  }
};

// Функция форматирования телефона
function formatPhoneNumber(value: string): string {
  const cleaned = value.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})$/);
  
  if (!match) return value;
  
  let formatted = '+7';
  if (match[2]) formatted += ` (${match[2]}`;
  if (match[2].length === 3) formatted += ')';
  if (match[3]) formatted += ` ${match[3]}`;
  if (match[4]) formatted += `-${match[4]}`;
  if (match[5]) formatted += `-${match[5]}`;
  
  return formatted;
}

export function SinglePanelCalculator() {
  const { config, loadingState, refreshConfig, isAPIConfig, isLocalConfig } = useCalculatorConfig();
  const { settings } = useSiteSettings();
  

  const containerRef = React.useRef<HTMLDivElement>(null);
  const [currentStep, setCurrentStep] = React.useState(0);
  const [isMobile, setIsMobile] = React.useState(false);

  // Определение мобильного устройства на клиенте
  React.useEffect(() => {
    setIsMobile(isMobileDevice());
  }, []);
  
  // Мобильные жесты для навигации между шагами
  useSwipeNavigation(
    containerRef,
    () => {
      // Swipe left - следующий шаг
      if (currentStep < 2) setCurrentStep(prev => prev + 1);
    },
    () => {
      // Swipe right - предыдущий шаг
      if (currentStep > 0) setCurrentStep(prev => prev - 1);
    }
  );

  // Pull-to-refresh для обновления конфигурации
  const { isRefreshing, pullProgress } = usePullToRefresh(
    containerRef,
    async () => {
      await refreshConfig();
    }
  );
  

  
  // Отладка конфигурации
  React.useEffect(() => {
    console.log('🔍 Calculator config loaded:', {
      config,
      loadingState,
      isAPIConfig,
      isLocalConfig,
      configType: config ? Object.keys(config) : 'null'
    });
  }, [config, loadingState, isAPIConfig, isLocalConfig]);
  
  const [data, setData] = useState<CalculatorData>({
    objectType: null,
    area: 100,
    installClass: 'optimal',
    routeType: 'floor',
    wallMaterial: 'none',
    panelType: 'surface',
    socketMode: 'auto',
    socketCount: 0,
    additionalWorks: []
  });
  
  // Removed area input mode toggle

  const [leadOpen, setLeadOpen] = useState(false);
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadFormData, setLeadFormData] = useState({
    name: '',
    phone: '',
    email: ''
  });
  const [lastLeadSubmitTime, setLastLeadSubmitTime] = useState<number | null>(null);
  const [selectedHouseWorks, setSelectedHouseWorks] = useState<string[]>([]);
  const [houseWorksTotal, setHouseWorksTotal] = useState(0);
  const [houseWorksDetails, setHouseWorksDetails] = useState<HouseWorkDetail[]>([]);
  const [extraCableHouse, setExtraCableHouse] = useState(0);
  const [selectedApartmentWorks, setSelectedApartmentWorks] = useState<string[]>([]);
  const [apartmentWorksTotal, setApartmentWorksTotal] = useState(0);
  const [apartmentWorksDetails, setApartmentWorksDetails] = useState<HouseWorkDetail[]>([]);
  const [extraCableApartment, setExtraCableApartment] = useState(0);
  // Скидка
  const [discountActive, setDiscountActive] = useState(false);
  const DISCOUNT_WORKS_PERCENT = 0.05;      // 5% с работ
  const DISCOUNT_MATERIALS_PERCENT = 0.05;  // 5% с материалов
  
  // Создаем адаптер конфигурации
  const configAdapter = useMemo(() => {
    // Всегда используем валидную конфигурацию
    const effectiveConfig = config || DEFAULT_CONFIG;
    
    try {
      console.log('🔧 Creating NewConfigAdapter with config:', effectiveConfig);
      const adapter = new NewConfigAdapter(effectiveConfig);
      // Load niche prices from database asynchronously
      adapter.loadNichePrices().then(() => {
        console.log('💰 Niche prices loaded in calculator');
        // Force re-render to use new prices
        setData(prev => ({ ...prev }));
      });
      return adapter;
    } catch (error) {
      console.error('❌ Error creating NewConfigAdapter:', error);
      console.log('📋 Falling back to default config');
      return new NewConfigAdapter(DEFAULT_CONFIG);
    }
  }, [config]);

  const updateData = useCallback((updates: Partial<CalculatorData>) => {
    setData(prev => ({ ...prev, ...updates }));
  }, []);

  const calculateResults = useMemo(() => {
    if (!configAdapter) {
      return {
        L_cable: 0, L_sht: 0, N_eff: 0, M_req: 0, discs: 0, crown_qty: 0,
        Mat_cable: 0, Mat_discs: 0, Mat_crown: 0, Mat_bur6: 0, Mat_panel: 0, Mat_base: 0, Mat_total: 0,
        Work_cab: 0, Work_sht: 0, Work_boxes: 0, Work_niche: 0, Work_base: 0, Work_total: 0,
        Total: 0,
        configVersion: 'unknown',
        configSource: 'local' as const,
        calculatedAt: new Date().toISOString()
      };
    }

    // Используем новый адаптер с полными формулами
    return configAdapter.calculate(data);
  }, [data, configAdapter]);

  // Расчёт модулей электрощита
  const modulesResult = useMemo(() => {
    if (!data.objectType || !data.area || data.area <= 0) {
      return null;
    }

    try {
      // Преобразуем данные калькулятора в формат модулей
      const objType = data.objectType as 'apartment' | 'house';
      
      // Маппинг пакетов: основной калькулятор → модули
      const packageMapping: Record<string, ModulesPackage> = {
        'basic': 'base',
        'optimal': 'optimal', 
        'premium': 'premium',
        'smart_wb': 'smart'
      };
      
      const pkg = packageMapping[data.installClass] || 'optimal';
      
      const modulesInput: ModulesCalcInput = {
        S: data.area,
        objType,
        pkg,
        opts: {
          phase: 1, // По умолчанию 1-фазный, можно добавить опцию выбора
          spd: false, // УЗИП - можно добавить галочку
          ovp: false, // Защита по напряжению - можно добавить галочку
          meter: false, // Модульный счётчик - можно добавить галочку
          ats: false, // АВР - можно добавить галочку
          smartExtras: pkg === 'smart' ? [
            { title: 'Базовая автоматизация', modules: 8 }
          ] : undefined
        }
      };

      return calcModules(modulesInput);
    } catch (error) {
      console.error('Ошибка расчёта модулей:', error);
      return null;
    }
  }, [data.objectType, data.area, data.installClass]);

  // Расчёт сборки щита
  const assemblyResult = useMemo(() => {
    if (!modulesResult || !config) {
      return null;
    }

    try {
      // Создаём конфигурацию цен из загруженного config
      const pricesConfig: PricesConfig = {
        assembly: {
          rate_per_module_rub: (config as any).assembly_rate_per_module || DEFAULT_PRICES_CONFIG.assembly.rate_per_module_rub,
          min_fee_rub: (config as any).assembly_min_fee || DEFAULT_PRICES_CONFIG.assembly.min_fee_rub
        }
      };

      return calcAssemblyFromModules(modulesResult, pricesConfig);
    } catch (error) {
      console.error('Ошибка расчёта сборки щита:', error);
      return null;
    }
  }, [modulesResult, config]);

  const formatPrice = useCallback((price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    }).format(price);
  }, []);

  const getThemeColors = useCallback(() => {
    if (data.objectType === 'apartment') {
      return { main: '#3b82f6', light: '#dbeafe', text: '#1e40af' };
    } else if (data.objectType === 'house') {
      return { main: '#22c55e', light: '#dcfce7', text: '#15803d' };
    }
    return { main: '#22c55e', light: '#dcfce7', text: '#15803d' };
  }, [data.objectType]);

  const theme = useMemo(() => getThemeColors(), [getThemeColors]);
  const results = calculateResults;

  // Подсчёты с учётом скидки
  const extraCableMeters = (data.objectType === 'house' ? extraCableHouse : 0) + (data.objectType === 'apartment' ? extraCableApartment : 0);
  const extraCableCost = configAdapter.getCablePricePerM() * extraCableMeters;
  const rawMaterialsTotal = results.Mat_total + extraCableCost;
  const rawWorksTotal = (assemblyResult?.cost || 0) + results.Work_total +
    (data.objectType === 'house' ? houseWorksTotal : 0) +
    (data.objectType === 'apartment' ? apartmentWorksTotal : 0);
  const discountFactorWorks = discountActive ? (1 - DISCOUNT_WORKS_PERCENT) : 1;
  const discountFactorMaterials = discountActive ? (1 - DISCOUNT_MATERIALS_PERCENT) : 1;
  const discountedMaterialsTotal = rawMaterialsTotal * discountFactorMaterials;
  const discountedWorksTotal = rawWorksTotal * discountFactorWorks;
  const grandTotalRaw = rawWorksTotal + rawMaterialsTotal;
  const grandTotal = discountedWorksTotal + discountedMaterialsTotal;

  // Показываем загрузку конфигурации
  if (loadingState.isLoading && !config) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
            <h2 className="text-2xl font-bold">Загрузка калькулятора...</h2>
          </div>
          <p className="text-gray-600">Получаем актуальные расценки из базы данных</p>
        </div>
      </section>
    );
  }

  return (
    <TooltipProvider>
      <section 
        className="py-16 transition-all duration-300"
        style={{ background: `linear-gradient(135deg, ${theme.light}15, #ffffff)` }}
      >
        <div className="max-w-7xl mx-auto px-4">
          {/* Заголовок */}
          <div className="text-center mb-8 md:mb-10">
            {/* Центрированный заголовок */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 px-4">
              <h2 className="text-xl sm:text-2xl md:text-4xl flex items-center gap-2 sm:gap-3 text-center" style={{ color: theme.main }}>
                <Zap className="w-5 h-5 sm:w-6 sm:h-6 md:w-10 md:h-10 animate-pulse flex-shrink-0" style={{ color: '#f59e0b' }} />
                <span className="leading-tight">Сколько стоит черновой электромонтаж для дома или квартиры?</span>
                <Zap className="w-5 h-5 sm:w-6 sm:h-6 md:w-10 md:h-10 animate-pulse flex-shrink-0" style={{ color: '#f59e0b' }} />
              </h2>
            </div>
            
            {/* Индикатор статуса конфигурации - отдельный блок */}
            <div className="flex justify-center mb-3">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={refreshConfig}
                    disabled={loadingState.isLoading}
                    className={`flex items-center gap-2 ${isAPIConfig ? 'border-green-500 text-green-700' : 'border-orange-500 text-orange-700'}`}
                  >
                    {loadingState.isLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : isAPIConfig ? (
                      <Wifi className="w-4 h-4" />
                    ) : (
                      <WifiOff className="w-4 h-4" />
                    )}
                    {isAPIConfig ? 'API' : 'Local'}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-sm">
                    <div className="font-semibold">
                      {isAPIConfig ? '🟢 Конфигурация из API' : '🟡 Локальная конфигурация'}
                    </div>
                    {isAPIConfig && results.configVersion && (
                      <div>Версия: {results.configVersion}</div>
                    )}
                    {loadingState.lastUpdated && (
                      <div>Обновлено: {new Date(loadingState.lastUpdated).toLocaleTimeString()}</div>
                    )}
                    {loadingState.error && (
                      <div className="text-red-500 mt-1">Ошибка: {loadingState.error}</div>
                    )}
                    <div className="mt-1 text-xs text-gray-500">
                      Нажмите для обновления
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </div>
            
            <div className="max-w-3xl mx-auto px-4">
              <p className="text-base md:text-lg text-gray-700">
                Вы сами можете сконфигурировать свой ценник — калькулятор посчитает стоимость за 3 минуты.
              </p>
              <div
                className="relative mt-4 overflow-hidden rounded-xl border text-base md:text-lg font-semibold text-emerald-900 shadow-lg"
                style={{
                  background:
                    'radial-gradient(1200px 200px at 10% -20%, rgba(34,197,94,0.25), transparent),\
                     radial-gradient(1000px 200px at 90% 120%, rgba(16,185,129,0.25), transparent),\
                     linear-gradient(90deg, #ecfdf5, #e6fffa)'
                }}
              >
                <div className="absolute inset-0 pointer-events-none" style={{
                  background:
                    'repeating-linear-gradient(45deg, rgba(16,185,129,0.08), rgba(16,185,129,0.08) 6px, transparent 6px, transparent 12px)'
                }} />
                <div className="relative p-4 md:p-5">
                  <div className="flex items-center gap-3 md:gap-4 mb-4">
                    <div className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full bg-emerald-100 ring-2 ring-emerald-300/60 shadow-sm">
                      <span className="text-xl md:text-2xl">🎁</span>
                    </div>
                    <div className="flex-1">
                      <div className="leading-snug">
                        При расчёте через калькулятор — скидка 10%
                      </div>
                      <div className="text-sm md:text-base font-normal text-emerald-700/90 mt-1">
                        {discountActive ? 'Скидка активирована и учтена в расчёте' : 'Скидка применяется к итоговой смете после отправки расчёта'}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setDiscountActive(v => !v)}
                      className={`px-6 py-3 rounded-lg text-sm md:text-base font-medium shadow-lg transition-all transform hover:scale-105 ${discountActive ? 'bg-emerald-800 text-white' : 'bg-emerald-600 text-white hover:brightness-110'} ${discountActive ? '' : 'animate-[pulse_1.6s_ease-in-out_infinite]'}`}
                    >
                      {discountActive ? '✅ Скидка активна' : '🎁 Активировать скидку'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Показать предупреждение если используется локальная конфигурация */}
            {isLocalConfig && (
              <div className="mt-4 p-3 bg-orange-100 border border-orange-300 rounded-lg max-w-2xl mx-auto">
                <div className="flex items-center gap-2 text-orange-700">
                  <WifiOff className="w-5 h-5" />
                  <span className="text-sm">
                    Используются базовые расценки. Для актуальных цен подключитесь к интернету.
                  </span>
                </div>
              </div>
            )}
            

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Левая колонка - Параметры */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* 1. Тип объекта */}
              <Card className="shadow-md border-2">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">1. Тип объекта</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 md:gap-6">
                    <Card 
                      className={`calculator-card cursor-pointer shadow-lg border-2 ${
                        data.objectType === 'apartment' ? 'selected ring-2 ring-black bg-blue-50' : ''
                      }`}
                      onClick={() => updateData({ objectType: 'apartment' })}
                    >
                      <CardContent className="p-4 md:p-6 flex flex-col items-center justify-center">
                        <div className="w-16 h-16 md:w-20 md:h-20 mb-3 md:mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                          <Building2 className="w-8 h-8 md:w-10 md:h-10 text-blue-600" />
                        </div>
                        <div className="text-center">
                          <h3 className="text-base md:text-lg font-medium">Квартира</h3>
                          <p className="text-xs md:text-sm text-gray-500 mt-1 md:mt-2">Многоквартирный дом</p>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card 
                      className={`calculator-card cursor-pointer shadow-lg border-2 ${
                        data.objectType === 'house' ? 'selected ring-2 ring-black bg-green-50' : ''
                      }`}
                      onClick={() => updateData({ objectType: 'house' })}
                    >
                      <CardContent className="p-4 md:p-6 flex flex-col items-center justify-center">
                        <div className="w-16 h-16 md:w-20 md:h-20 mb-3 md:mb-4 bg-green-100 rounded-full flex items-center justify-center">
                          <Home className="w-8 h-8 md:w-10 md:h-10 text-green-600" />
                        </div>
                        <div className="text-center">
                          <h3 className="text-base md:text-lg font-medium">Частный дом</h3>
                          <p className="text-xs md:text-sm text-gray-500 mt-1 md:mt-2">Загородный дом</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>

              {/* 2. Площадь и класс */}
              <Card className="shadow-md border-2">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">2. Площадь и класс монтажа</CardTitle>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div>
                    <div className="relative mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <Label className="text-lg flex items-center gap-2">
                          <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />
                          Площадь: {data.area} м<sup>2</sup>
                        </Label>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mt-4 mb-6 justify-center">
                        {[70, 100, 150, 200, 250, 300, 350].map((presetArea) => (
                          <button
                            key={presetArea}
                            onClick={() => updateData({ area: presetArea })}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                              data.area === presetArea
                                ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg scale-105'
                                : 'bg-gray-100 hover:bg-yellow-100 text-gray-700 hover:shadow'
                            }`}
                          >
                            {presetArea} м<sup>2</sup>
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div className="relative pt-6 md:pt-8 pb-4 md:pb-6 px-4 md:px-6 rounded-lg bg-gradient-to-r from-yellow-50/50 via-blue-50/30 to-green-50/50 border-2 border-blue-300/50 shadow-md">
                      <div className="absolute -top-4 md:-top-5 left-1/2 transform -translate-x-1/2 z-10">
                        <div className="bg-blue-600 text-white px-4 md:px-5 py-1.5 md:py-2 rounded-full shadow-lg text-xs md:text-sm font-medium whitespace-nowrap">
                          Укажите площадь вашего дома или квартиры
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-center gap-3 mt-3 md:mt-2">
                        <div className="relative w-40 md:w-48">
                          <Input
                            type="number"
                            min={CONFIG.bounds.area_min}
                            max={CONFIG.bounds.area_max}
                            value={data.area}
                            onChange={(e) => {
                              const value = parseInt(e.target.value);
                              if (!isNaN(value) && value > 0) {
                                updateData({ area: value });
                              } else if (e.target.value === '') {
                                updateData({ area: 0 });
                              }
                            }}
                            className="w-full text-center text-xl md:text-2xl font-medium border-2 border-blue-300 focus:border-blue-500 h-12 md:h-14 pr-10 md:pr-12 rounded-xl shadow-sm"
                            placeholder="100"
                          />
                          <span className="absolute right-3 md:right-4 top-1/2 transform -translate-y-1/2 text-lg md:text-xl font-medium text-gray-600">м<sup>2</sup></span>
                        </div>
                      </div>
                      <div className="flex justify-center mt-2 md:mt-3">
                        <p className="text-xs md:text-sm text-blue-600 font-medium bg-white/80 px-2 md:px-3 py-0.5 md:py-1 rounded-md">
                          Минимум: {CONFIG.bounds.area_min} м<sup>2</sup>, Максимум: {CONFIG.bounds.area_max} м<sup>2</sup>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 md:gap-5">
                    {Object.entries(CONFIG.tariffs).map(([key, tariff]) => (
                      <Card 
                        key={key}
                        className={`calculator-card cursor-pointer relative shadow-lg border-2 ${
                          data.installClass === key ? 'selected ring-2 ring-black' : ''
                        }`}
                        style={{
                          backgroundColor: data.installClass === key ? `${tariff.color}10` : undefined
                        } as React.CSSProperties}
                        onClick={() => updateData({ installClass: key as any })}
                      >
                        {'recommended' in tariff && tariff.recommended && (
                          <Badge className="absolute -top-2 -right-2 gradient-recommended text-xs md:text-sm px-2 py-0.5 md:px-3 md:py-1 whitespace-nowrap">
                            Рекомендуем
                          </Badge>
                        )}
                        {isMobile ? (
                          <Popover>
                            <PopoverTrigger asChild>
                              <button type="button" aria-label="Подробнее о пакете" className="absolute top-2 left-2 w-6 h-6 md:w-7 md:h-7 rounded-full bg-blue-600 text-white text-xs md:text-sm font-extrabold flex items-center justify-center shadow-lg ring-2 ring-white/80">!</button>
                            </PopoverTrigger>
                            <PopoverContent side="top" align="center" sideOffset={10} className="!bg-white !text-gray-900 shadow-xl border border-gray-200 rounded-lg p-4 text-sm leading-6 max-w-[300px] z-50">
                              <div className="text-sm">
                                <div className="font-semibold text-base mb-2">{tariff.title}</div>
                                <div className="mb-3 text-gray-700">{tariff.description}</div>
                                {'features' in tariff && Array.isArray((tariff as any).features) && (
                                  <ul className="list-disc pl-5 space-y-1.5 marker:text-blue-600">
                                    {(tariff as any).features.map((f: string, i: number) => (
                                      <li key={i}>{f}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </PopoverContent>
                          </Popover>
                        ) : (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="absolute top-2 left-2 w-7 h-7 rounded-full bg-blue-600 text-white text-sm font-extrabold flex items-center justify-center shadow-lg cursor-help ring-2 ring-white/80">!</div>
                            </TooltipTrigger>
                            <TooltipContent side="top" align="center" sideOffset={10} className="!bg-white !text-gray-900 shadow-xl border border-gray-200 rounded-lg p-4 text-sm leading-6 max-w-[360px] z-50">
                              <div className="text-sm">
                                <div className="font-semibold text-base mb-2">{tariff.title}</div>
                                <div className="mb-3 text-gray-700">{tariff.description}</div>
                                {'features' in tariff && Array.isArray((tariff as any).features) && (
                                  <ul className="list-disc pl-5 space-y-1.5 marker:text-blue-600">
                                    {(tariff as any).features.map((f: string, i: number) => (
                                      <li key={i}>{f}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        )}
                        <CardContent className="p-3 md:p-5 flex flex-col items-center justify-center">
                          <div 
                            className="w-10 h-10 md:w-12 md:h-12 mb-2 md:mb-3 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: `${tariff.color}20`, color: tariff.color }}
                          >
                            {key === 'basic' && <Star className="w-5 h-5 md:w-6 md:h-6" />}
                            {key === 'optimal' && <CheckCircle className="w-5 h-5 md:w-6 md:h-6" />}
                            {key === 'premium' && <Crown className="w-5 h-5 md:w-6 md:h-6" />}
                            {key === 'smart_wb' && <Zap className="w-5 h-5 md:w-6 md:h-6" />}
                          </div>
                          <div className="text-center">
                            <h4 className="text-sm md:text-lg font-medium">{tariff.title}</h4>
                            {tariff.price_info && (
                              <div className="text-xs md:text-base mt-1 md:mt-2 font-medium">
                                {tariff.price_info}
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 3. Способ прокладки */}
              <Card className="shadow-md border-2">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">3. Способ прокладки кабеля</CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup 
                    value={data.routeType} 
                    onValueChange={(value) => updateData({ routeType: value as any })}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card 
                        className={`p-6 shadow-lg border-2 cursor-pointer calculator-card ${
                          data.routeType === 'floor' ? 'selected ring-2 ring-black bg-green-50' : ''
                        }`}
                        onClick={() => updateData({ routeType: 'floor' })}
                      >
                        <div className="flex items-center space-x-4">
                          <RadioGroupItem value="floor" id="floor" className="w-5 h-5" />
                          <div className="flex-1">
                            <Label htmlFor="floor" className="text-lg font-semibold">По полу</Label>
                            <p className="text-base text-gray-600 mt-2">Более простой монтаж, экономия</p>
                          </div>
                        </div>
                      </Card>
                      
                      <Card 
                        className={`p-6 shadow-lg border-2 cursor-pointer calculator-card ${
                          data.routeType === 'ceiling' ? 'selected ring-2 ring-black bg-blue-50' : ''
                        }`}
                        onClick={() => updateData({ routeType: 'ceiling' })}
                      >
                        <div className="flex items-center space-x-4">
                          <RadioGroupItem value="ceiling" id="ceiling" className="w-5 h-5" />
                          <div className="flex-1">
                            <Label htmlFor="ceiling" className="text-lg font-semibold">По потолку</Label>
                            <p className="text-base text-gray-600 mt-2">Более эстетично, скрытые коммуникации</p>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>

              {/* 4. Материал стен */}
              <Card className="shadow-md border-2">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">4. Материал стен</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
                    {configAdapter && Object.entries(configAdapter.getMaterialsForUI()).map(([key, material]) => (
                      <Card 
                        key={key}
                        className={`calculator-card cursor-pointer shadow-lg border-2 ${
                          data.wallMaterial === key ? 'selected ring-2 ring-black' : ''
                        }`}
                        style={{
                          backgroundColor: data.wallMaterial === key ? `${material.color}10` : undefined
                        } as React.CSSProperties}
                        onClick={() => updateData({ wallMaterial: key as any })}
                      >
                        <CardContent className="p-3 md:p-5 text-center">
                          <div className="mx-auto mb-2 md:mb-3 flex justify-center">
                            <MaterialIcon type={key as any} className="w-12 h-12 md:w-14 md:h-14" />
                          </div>
                          <h4 className="text-sm md:text-base font-medium">{material.title}</h4>
                          <div className="text-xs md:text-sm mt-1 md:mt-2" style={{ color: material.color }}>
                            {material.price_per_m} ₽/п.м
                          </div>
                          {'recommended' in material && material.recommended && (
                            <Badge className="mt-1 md:mt-2 text-xs md:text-sm px-2 py-0.5 md:px-3 md:py-1">Популярный</Badge>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 5. Тип установки электрощита */}
              <Card className="shadow-md border-2">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">5. Тип установки электрощита</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card 
                      className={`calculator-card cursor-pointer shadow-lg border-2 ${
                        data.panelType === 'surface' ? 'selected ring-2 ring-black bg-green-50' : ''
                      }`}
                      onClick={() => updateData({ panelType: 'surface' })}
                    >
                      <CardContent className="p-8 text-center">
                        <div className="w-20 h-20 mx-auto mb-5 bg-green-100 rounded-full flex items-center justify-center">
                          <div className="text-3xl">📦</div>
                        </div>
                        <h3 className="text-lg">Накладная</h3>
                        <p className="text-base text-gray-600 mt-3">Щит на поверхности стены</p>
                        <div className="text-lg font-bold text-green-700 mt-3">0 ₽ доплаты</div>
                      </CardContent>
                    </Card>
                    
                    <Card 
                      className={`calculator-card cursor-pointer shadow-lg border-2 ${
                        data.panelType === 'recessed' ? 'selected ring-2 ring-black bg-blue-50' : ''
                      }`}
                      onClick={() => updateData({ panelType: 'recessed' })}
                    >
                      <CardContent className="p-8 text-center">
                        <div className="w-20 h-20 mx-auto mb-5 bg-blue-100 rounded-full flex items-center justify-center">
                          <div className="text-3xl">🔳</div>
                        </div>
                        <h3 className="text-lg">Внутренняя</h3>
                        <p className="text-base text-gray-600 mt-3">Встроенная в стену</p>
                        <div className="text-lg font-bold text-blue-700 mt-3">
                          {data.wallMaterial !== 'none' && modulesResult
                            ? (() => {
                                const totalModules = modulesResult.totalModules || 0;
                                console.log(`🏗️ Calculating niche price for: modules=${totalModules}, material=${data.wallMaterial}`);
                                const nichePrice = configAdapter.getNichePrice(totalModules, data.wallMaterial);
                                console.log(`🏗️ Niche price result: ${nichePrice} ₽`);
                                return `+ ${formatPrice(nichePrice)}`;
                              })()
                            : '+ выберите материал'
                          }
                        </div>
                        <div className="text-sm text-gray-500 mt-1">за вырезку ниши</div>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>

              {/* 6. Розетки и выключатели */}
              <Card className="shadow-md border-2">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">6. Розетки и выключатели</CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup 
                    value={data.socketMode} 
                    onValueChange={(value) => updateData({ socketMode: value as any })}
                    className="space-y-6"
                  >
                    <Card 
                      className={`p-6 shadow-lg border-2 cursor-pointer calculator-card ${
                        data.socketMode === 'auto' ? 'selected ring-2 ring-black bg-blue-50' : ''
                      }`}
                      onClick={() => updateData({ socketMode: 'auto' })}
                    >
                      <div className="flex items-center space-x-4">
                        <RadioGroupItem value="auto" id="auto" className="w-5 h-5" />
                        <div className="flex-1">
                          <Label htmlFor="auto" className="text-lg font-semibold">Авто-расчёт</Label>
                          <p className="text-base text-gray-600 mt-2">
                            Оптимальное количество: {data.objectType ? Math.ceil(data.area * (data.objectType === 'house' ? 0.45 : 0.4)) : Math.ceil(data.area * 0.4)} шт
                          </p>
                        </div>
                      </div>
                    </Card>
                    
                    <Card 
                      className={`p-6 shadow-lg border-2 cursor-pointer calculator-card ${
                        data.socketMode === 'manual' ? 'selected ring-2 ring-black bg-orange-50' : ''
                      }`}
                      onClick={() => updateData({ socketMode: 'manual' })}
                    >
                      <div className="flex items-center space-x-4">
                        <RadioGroupItem value="manual" id="manual" className="w-5 h-5" />
                        <div className="flex-1">
                          <Label htmlFor="manual" className="text-lg font-semibold">Ввести вручную</Label>
                          {data.socketMode === 'manual' && (
                            <div className="mt-3">
                              <Input
                                type="number"
                                min="0"
                                value={data.socketCount === 0 ? '' : data.socketCount}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val === '') {
                                    updateData({ socketCount: 0 });
                                  } else {
                                    const value = parseInt(val);
                                    if (!isNaN(value) && value >= 0) {
                                      updateData({ socketCount: value });
                                    }
                                  }
                                }}
                                onFocus={(e) => {
                                  if (e.target.value === '0') {
                                    e.target.select();
                                  }
                                }}
                                className="w-24 text-center border-2 border-orange-300 focus:border-orange-500"
                                placeholder="0"
                              />
                              <p className="text-xs text-gray-500 mt-1">шт.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                    
                    <Card 
                      className={`p-6 shadow-lg border-2 cursor-pointer calculator-card ${
                        data.socketMode === 'none' ? 'selected ring-2 ring-black bg-gray-50' : ''
                      }`}
                      onClick={() => updateData({ socketMode: 'none' })}
                    >
                      <div className="flex items-center space-x-4">
                        <RadioGroupItem value="none" id="none" className="w-5 h-5" />
                        <div className="flex-1">
                          <Label htmlFor="none" className="text-lg">Не требуется</Label>
                          <p className="text-base text-gray-600 mt-2">Уже установлены или не нужны</p>
                        </div>
                      </div>
                    </Card>
                  </RadioGroup>
                </CardContent>
              </Card>

              {/* 7. Расчёт модулей в электрощите */}
              <Card className="shadow-md border-2">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">7. Модули в электрощите</CardTitle>
                </CardHeader>
                <CardContent>
                  {modulesResult ? (
                    <div className="space-y-4">
                      {/* Основной результат */}
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">
                          {modulesResult.totalModules} модулей
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          Требуется для электрощита
                        </div>
                      </div>

                      {/* Разбивка */}
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex justify-between">
                          <span>База:</span>
                          <Badge variant="secondary">{modulesResult.breakdown.baseWithoutReserve} мод.</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>С резервом:</span>
                          <Badge variant="secondary">{modulesResult.breakdown.baseRounded} мод.</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Добавки:</span>
                          <Badge variant="outline">{modulesResult.breakdown.addOptions} мод.</Badge>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Итого:</span>
                          <Badge>{modulesResult.totalModules} мод.</Badge>
                        </div>
                      </div>

                      {/* Краткие пояснения */}
                      <div className="text-xs text-gray-600 space-y-1">
                        <div>• Резерв {(modulesResult.breakdown.reserveFactor * 100).toFixed(0)}% заложен</div>
                        <div>• Базовый ввод включён в расчёт</div>
                        <div>• Корпус на ~{Math.ceil(modulesResult.totalModules / 18)} ряда</div>
                        {assemblyResult && (
                          <div className="text-blue-600">• Сборка: {formatPrice(assemblyResult.cost)} ({formatPrice(assemblyResult.rate)}/мод)</div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-gray-500">
                      <div className="text-sm">
                        Выберите тип объекта и площадь для расчёта модулей
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* 8. Дополнительные работы */}
              {data.objectType === 'house' && (
                <Card>
                  <CardHeader>
                    <CardTitle>8. Дополнительные работы для дома</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <HouseWorks
                      selectedWorks={selectedHouseWorks}
                      onWorksChange={setSelectedHouseWorks}
                      area={data.area}
                      onTotalChange={setHouseWorksTotal}
                      onDetailsChange={setHouseWorksDetails}
                      onExtraCableChange={setExtraCableHouse}
                    />
                  </CardContent>
                </Card>
              )}
              
              {data.objectType === 'apartment' && (
                <Card>
                  <CardHeader>
                    <CardTitle>8. Дополнительные работы для квартиры</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ApartmentWorks
                      selectedWorks={selectedApartmentWorks}
                      onWorksChange={setSelectedApartmentWorks}
                      area={data.area}
                      onTotalChange={setApartmentWorksTotal}
                      onDetailsChange={setApartmentWorksDetails}
                      onExtraCableChange={setExtraCableApartment}
                    />
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Правая колонка - Результаты */}
            <div className="space-y-6">
              <Card className="sticky top-4 shadow-lg border-2">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Calculator className="w-6 h-6" />
                    Результат расчёта
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Технические показатели с подсказками */}
                  <div>
                    <h4 className="text-base mb-4 flex items-center gap-2" style={{ color: '#06b6d4' }}>
                      <Info className="w-4 h-4" />
                      Технические показатели
                    </h4>
                    <div className="space-y-3 text-sm">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex justify-between cursor-help">
                            <span>Кабель:</span>
                            <span className="font-medium">{results.L_cable} м</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-xs">
                            L_cable = S × k_area × k_route<br/>
                            L_cable = {data.area} × k_area × {data.routeType === 'floor' ? '0.75' : '1.0'}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                      
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex justify-between cursor-help">
                            <span>Штроба:</span>
                            <span className="font-medium">{results.L_sht} п.м</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-xs">
                            L_sht = L_cable × alpha<br/>
                            L_sht = {results.L_cable} × alpha
                          </div>
                        </TooltipContent>
                      </Tooltip>
                      
                      <div className="flex justify-between">
                        <span>Розетки и выключатели:</span>
                        <span className="font-medium">{results.N_eff} шт</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Материалы */}
                  <div>
                    <h4 className="text-base mb-4 flex items-center gap-2" style={{ color: '#f59e0b' }}>
                      <Package className="w-4 h-4" />
                      Материалы
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Кабель ({results.L_cable + (data.objectType === 'house' ? extraCableHouse : 0) + (data.objectType === 'apartment' ? extraCableApartment : 0)}м):</span>
                        <span className="font-medium">{formatPrice(results.Mat_cable + (configAdapter.getCablePricePerM() * ((data.objectType === 'house' ? extraCableHouse : 0) + (data.objectType === 'apartment' ? extraCableApartment : 0))))}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Алм. диски ({results.discs}шт):</span>
                        <span className="font-medium">{formatPrice(results.Mat_discs)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Коронки ({results.crown_qty}шт):</span>
                        <span className="font-medium">{formatPrice(results.Mat_crown)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Буры (3шт):</span>
                        <span className="font-medium">{formatPrice(results.Mat_bur6)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Корпус щита ({modulesResult?.totalModules || results.M_req}мод):</span>
                        <span className="font-medium">{formatPrice(results.Mat_panel)}</span>
                      </div>
                      {modulesResult && (
                        <div className="flex justify-between text-xs text-blue-600">
                          <span>└ Расчёт: {modulesResult.breakdown.baseRounded} + {modulesResult.breakdown.addOptions}мод</span>
                          <span>{modulesResult.breakdown.reserveFactor * 100}% резерв</span>
                        </div>
                      )}
                      <div className="flex justify-between font-semibold text-orange-600 border-t pt-2">
                        <span>Итого материалы:</span>
                        <div className="flex flex-col items-end">
                          <span>{formatPrice(discountActive ? discountedMaterialsTotal : rawMaterialsTotal)}</span>
                          {discountActive && (
                            <span className="text-xs text-gray-500 line-through">{formatPrice(rawMaterialsTotal)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Работы */}
                  <div>
                    <h4 className="text-base mb-4 flex items-center gap-2" style={{ color: theme.main }}>
                      <Hammer className="w-4 h-4" />
                      Работы
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Укладка кабеля ({results.L_cable}м):</span>
                        <span className="font-medium">{formatPrice(results.Work_cab)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Штробление ({results.L_sht}м):</span>
                        <span className="font-medium">{formatPrice(results.Work_sht)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Сверление розеток и выключателей ({results.N_eff}шт):</span>
                        <span className="font-medium">{formatPrice(results.Work_boxes)}</span>
                      </div>
                      {results.Work_niche > 0 && (
                        <div className="flex justify-between">
                          <span>Вырезка ниши ({modulesResult?.totalModules || results.M_req}мод) - {data.wallMaterial}:</span>
                          <span className="font-medium">{formatPrice(results.Work_niche)}</span>
                        </div>
                      )}
                      {assemblyResult && (
                        <div className="flex justify-between">
                          <span>Сборка щита ({assemblyResult.units}мод):</span>
                          <span className="font-medium">{formatPrice(assemblyResult.cost)}</span>
                        </div>
                      )}
                      {assemblyResult && (
                        <div className="flex justify-between text-xs text-blue-600">
                          <span>└ {assemblyResult.units} × {formatPrice(assemblyResult.rate)}</span>
                          <span>за модуль</span>
                        </div>
                      )}
                      {((data.objectType === 'house' && houseWorksTotal > 0) || 
                        (data.objectType === 'apartment' && apartmentWorksTotal > 0)) && (
                        <>
                          <div className="flex justify-between font-medium text-gray-700 mt-2">
                            <span>Дополнительные работы:</span>
                            <span>{formatPrice(data.objectType === 'house' ? houseWorksTotal : apartmentWorksTotal)}</span>
                          </div>
                          {(data.objectType === 'house' ? houseWorksDetails : apartmentWorksDetails).map((work, index) => (
                            <div key={work.id} className="flex justify-between text-xs text-gray-600 pl-4">
                              <span>└ {work.title} ({work.quantity} {work.unit})</span>
                              <span>{formatPrice(work.price)}</span>
                            </div>
                          ))}
                        </>
                      )}
                      <div className="flex justify-between font-semibold border-t pt-2" style={{ color: theme.main }}>
                        <span>Итого работы:</span>
                        <span>{formatPrice((assemblyResult?.cost || 0) + results.Work_total + 
                          (data.objectType === 'house' ? houseWorksTotal : 0) +
                          (data.objectType === 'apartment' ? apartmentWorksTotal : 0))}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Итого с подсказкой о доме */}
                  <div 
                    className="p-6 rounded-lg text-center border-2"
                    style={{ 
                      background: `linear-gradient(135deg, ${theme.light}40, ${theme.light}20)`,
                      borderColor: `${theme.main}40`
                    }}
                  >
                    <div className="text-xl flex items-center justify-center gap-2" style={{ color: theme.text }}>
                      ИТОГО
                      {data.objectType === 'house' && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="w-4 h-4 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            Для дома применен коэффициент ×1.3 (+30%)
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                    <div className="text-3xl font-bold mt-2" style={{ color: theme.main }}>
                      {formatPrice(discountActive ? grandTotal : grandTotalRaw)}
                    </div>
                    {discountActive && (
                      <div className="text-sm text-emerald-600 mt-1 flex items-center gap-1">
                        <span>🎁</span>
                        <span>Скидка 10% применена!</span>
                        <span className="text-gray-500 line-through">{formatPrice(grandTotalRaw)}</span>
                      </div>
                    )}
                    {data.objectType === 'house' && (
                      <div className="text-sm text-gray-600 mt-1">
                        включен коэффициент частного дома
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <Button 
                      className="w-full text-base py-3"
                      style={{ backgroundColor: theme.main }}
                      onClick={() => setLeadOpen(true)}
                    >
                      <FileText className="w-5 h-5 mr-2" />
                      Получить смету
                    </Button>
                  </div>

                  <Dialog open={leadOpen} onOpenChange={setLeadOpen}>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Получить смету</DialogTitle>
                        <DialogDescription>
                          Оставьте контакты — пришлём смету и свяжемся для уточнения.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-3">
                        <Input
                          placeholder="Имя"
                          required
                          value={leadFormData.name}
                          onChange={(e) => setLeadFormData(v => ({ ...v, name: e.target.value }))}
                        />
                        <Input
                          placeholder="Телефон"
                          required
                          inputMode="tel"
                          value={leadFormData.phone}
                          onChange={(e) => {
                            const raw = e.target.value;
                            let next = raw;
                            if (!raw.startsWith('+7')) {
                              next = '+7 ' + raw.replace(/[^0-9]/g, '');
                            }
                            setLeadFormData(v => ({ ...v, phone: next }));
                          }}
                        />
                        <Input
                          placeholder="Email (необязательно)"
                          type="email"
                          value={leadFormData.email}
                          onChange={(e) => setLeadFormData(v => ({ ...v, email: e.target.value }))}
                        />
                        {leadError && (
                          <div className="text-sm text-red-600">{leadError}</div>
                        )}
                      </div>
                      <DialogFooter>
                        <Button
                          className="w-full"
                          disabled={leadSubmitting}
                          style={{ backgroundColor: theme.main }}
                          onClick={async () => {
                            try {
                              setLeadError(null);
                              const now = Date.now();
                              if (lastLeadSubmitTime && now - lastLeadSubmitTime < 30000) {
                                toast.warning('Подождите 30 секунд перед повторной отправкой');
                                return;
                              }
                              if (!leadFormData.name.trim() || !leadFormData.phone.trim()) {
                                setLeadError('Имя и телефон обязательны');
                                return;
                              }
                              setLeadSubmitting(true);

                              const extraWorkTotal = (data.objectType === 'house' ? houseWorksTotal : (data.objectType === 'apartment' ? apartmentWorksTotal : 0));
                              const extraDetails = (data.objectType === 'house' ? houseWorksDetails : (data.objectType === 'apartment' ? apartmentWorksDetails : []));
                              const extrasAsDynamic = (extraDetails || []).map((it) => ({
                                name: it.title,
                                qty: it.quantity,
                                unit: it.unit,
                                total: it.price
                              }));

                              const discountInfo = discountActive ? {
                                active: true,
                                percentWorks: DISCOUNT_WORKS_PERCENT,
                                percentMaterials: DISCOUNT_MATERIALS_PERCENT,
                                worksRaw: rawWorksTotal,
                                worksDiscounted: discountedWorksTotal,
                                materialsRaw: rawMaterialsTotal,
                                materialsDiscounted: discountedMaterialsTotal,
                                totalRaw: grandTotalRaw,
                                totalDiscounted: grandTotal
                              } : { active: false, percentWorks: 0, percentMaterials: 0 };

                              const resultsForPdf: any = {
                                grandTotal: discountActive ? grandTotal : grandTotalRaw,
                                totalWork: discountActive ? discountedWorksTotal : rawWorksTotal,
                                totalMaterials: discountActive ? discountedMaterialsTotal : rawMaterialsTotal,
                                cableLength: results.L_cable,
                                chaseLength: results.L_sht,
                                socketsCount: results.N_eff,
                                M_req: results.M_req,
                                discs: results.discs,
                                crown_qty: results.crown_qty,
                                cableWork: results.Work_cab || 0,
                                chaseWork: results.Work_sht || 0,
                                socketsWork: results.Work_boxes || 0,
                                nicheWork: results.Work_niche || 0,
                                shieldAssemblyWork: (assemblyResult?.cost || 0),
                                Mat_cable: results.Mat_cable || 0,
                                Mat_discs: results.Mat_discs || 0,
                                Mat_crown: results.Mat_crown || 0,
                                Mat_bur6: results.Mat_bur6 || 0,
                                Mat_panel: results.Mat_panel || 0,
                                dynamicWorkItems: [
                                  ...(((results as any).detailed?.dynamicWorkItems || (results as any).dynamicWorkItems) || []),
                                  ...extrasAsDynamic
                                ],
                                dynamicMaterialItems: (results as any).detailed?.dynamicMaterialItems || (results as any).dynamicMaterialItems,
                                labels: (results as any).labels || {},
                                detailed: (results as any).detailed || {},
                                smartHomeWork: 0,
                                smartHomeMaterials: 0,
                                additionalMaterials: 0,
                                discount: discountInfo,
                                _debug: results
                              };

                              const deviceInfo = {
                                userAgent: navigator.userAgent,
                                platform: navigator.platform,
                                language: navigator.language,
                                screen: { w: window.screen.width, h: window.screen.height, dpr: window.devicePixelRatio }
                              };

                              const payload = {
                                name: leadFormData.name.trim(),
                                phone: leadFormData.phone.trim(),
                                email: leadFormData.email.trim() || undefined,
                                service: 'Калькулятор',
                                message: JSON.stringify({ formData: data, results: resultsForPdf, deviceInfo }),
                                status: 'new' as const,
                                total_cost: resultsForPdf.grandTotal
                              };

                              const { createOrder } = await import('../utils/api');
                              const resp = await createOrder(payload as any);
                              const leadId = resp.id || `local-${Date.now()}`;

                              const pdfOpts = {
                                company: {
                                  name: 'SPB ELECTRO',
                                  phone: settings.phone,
                                  email: settings.email,
                                  website: 'spbelectro.pro'
                                },
                                formData: data,
                                results: resultsForPdf,
                                filename: `smeta-spb-electro-${leadId}.pdf`
                              } as const;

                              if (isMobile) {
                                await downloadQuotePDFFromHTML(pdfOpts);
                              } else {
                                await downloadQuotePDF(pdfOpts);
                              }

                              setLastLeadSubmitTime(Date.now());
                              setLeadOpen(false);
                              toast.success('Спасибо! Смета скачана. Мы свяжемся.');
                            } catch (err: any) {
                              console.error('Lead submit error:', err);
                              setLeadError('Не удалось отправить. Попробуйте позже.');
                              toast.error('Ошибка отправки');
                            } finally {
                              setLeadSubmitting(false);
                            }
                          }}
                        >
                          {leadSubmitting ? 'Отправка...' : 'Отправить и получить смету'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </TooltipProvider>
  );
}
