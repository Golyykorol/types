
// Типы для калькулятора электромонтажа

export interface CalculatorFormData {
  // Основные параметры
  area: number;
  objectType: 'apartment' | 'house';
  installClass: 'basic' | 'optimal' | 'premium';
  wallMaterial: 'aerated_concrete' | 'brick' | 'concrete';
  
  // Подрозетники
  socketsMode: 'auto' | 'manual';
  socketsCount?: number;
  
  // Дополнительные опции
  airConditioners: number;
  ventilation: number;
  smartHome: boolean;
  shieldType: 'standard' | 'smart';
  
  // Опции для частного дома
  houseOptions?: {
    slidingGates: boolean;           // Откатные ворота
    septic: boolean;                 // Септик
    landscapeLighting: boolean;      // Ландшафтное освещение
    linearLighting: boolean;         // Линейная подсветка дома
    facadeLighting: boolean;         // Фасадное освещение
    housePerimeter?: number;         // Периметр дома для фасадного освещения (метры)
  };
}

export interface CalculatorResults {
  // Технические показатели
  cableLength: number;
  chaseLength: number;
  socketsCount: number;
  
  // Стоимость работ
  cableWork: number;
  chaseWork: number;
  socketsWork: number;
  smartHomeWork: number;
  additionalWork: number;
  totalWork: number;
  
  // Детализация дополнительных работ
  airConditionerWork?: number;
  ventilationWork?: number;
  shieldWork?: number;
  
  // Работы для частного дома
  houseWork?: {
    slidingGatesWork?: number;      // Работы по воротам
    septicWork?: number;            // Работы по септику
    landscapeLightingWork?: number; // Работы по ландшафтному освещению
    linearLightingWork?: number;    // Работы по линейной подсветке
    facadeLightingWork?: number;    // Работы по фасадному освещению
  };
  
  // Дополнительные материалы для частного дома
  houseMaterials?: {
    slidingGatesCable?: number;     // Кабель для ворот (метры)
    septicCable?: number;           // Кабель для септика (метры)  
    landscapeCable?: number;        // Кабель для ландшафта (метры)
    linearCable?: number;           // Кабель для линейной подсветки (метры)
    facadeCable?: number;           // Кабель для фасада (метры)
  };
  
  // Материалы
  materials: number;
  additionalMaterials?: number;
  smartHomeMaterials: number;
  totalMaterials: number;
  
  // Итого
  grandTotal: number;
  
  // Коэффициенты (для отображения)
  kCab: number;
  kStr: number;
  dPr: number;
  kMat: number;
}

export interface PricingConfig {
  // Коэффициенты
  factors: {
    K_STR: number;
    D_PR: number;
    K_MAT: number;
  };
  
  // K_cab по типу объекта и классу
  kCab: {
    [key in 'apartment' | 'house']: {
      [key in 'basic' | 'optimal' | 'premium']: number;
    };
  };
  
  // Тарифы на работы
  workPrices: {
    cablePerM: number;
    chasePerM: {
      aerated_concrete: number;
      brick: number;
      concrete: number;
    };
    socketDrill: number;
    smartHomeWorkPerM2: number;
    smartHomeMaterialsPerM2: number;
    airConditionerInstall: number;
    ventilationInstall: number;
    shieldStandard: number;
    shieldSmart: number;
    
    // Тарифы для частного дома
    houseOptions: {
      slidingGatesWork: number;      // Работы по воротам
      septicWork: number;            // Работы по септику
      landscapeLightingWork: number; // Работы по ландшафтному освещению (по согласованию)
      linearLightingPerM: number;    // Работы по линейной подсветке за метр
      facadeLightingPerM: number;    // Работы по фасадному освещению за метр
      
      slidingGatesCableM: number;    // Кабель для ворот (метры)
      septicCableM: number;          // Кабель для септика (метры)
      linearLightingCablePerSegment: number; // Кабель для линейной подсветки на 50 кв.м
      facadeLightingCablePerSegment: number; // Кабель для фасада на 50м периметра
    };
  };
}

export interface LeadFormData {
  name: string;
  phone: string;
  email?: string;
  message?: string;
  leadType: 'email_quote' | 'pdf_download' | 'call_measurer';
  calculatorData: CalculatorFormData;
  calculatorResults: CalculatorResults;
}

export interface QuotePDFData {
  // Данные клиента
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  
  // Параметры расчета
  calculatorData: CalculatorFormData;
  results: CalculatorResults;
  
  // Служебные данные
  quoteNumber: string;
  date: string;
  companyInfo: {
    name: string;
    phone: string;
    email: string;
    website: string;
  };
}

export const DEFAULT_PRICING_CONFIG: PricingConfig = {
  factors: {
    K_STR: 0.3,
    D_PR: 0.4,
    K_MAT: 1.15
  },
  kCab: {
    apartment: {
      basic: 5,
      optimal: 7,
      premium: 9
    },
    house: {
      basic: 6,
      optimal: 8,
      premium: 11
    }
  },
  workPrices: {
    cablePerM: 130,
    chasePerM: {
      aerated_concrete: 150,
      brick: 400,
      concrete: 600
    },
    socketDrill: 500,
    smartHomeWorkPerM2: 3000,
    smartHomeMaterialsPerM2: 3000,
    airConditionerInstall: 2500,
    ventilationInstall: 3500,
    shieldStandard: 8000,
    shieldSmart: 15000,
    
    // Тарифы для частного дома
    houseOptions: {
      slidingGatesWork: 7000,        // Работы по воротам
      septicWork: 7000,              // Работы по септику
      landscapeLightingWork: 0,      // По согласованию
      linearLightingPerM: 130,       // 130₽ за метр прокладки
      facadeLightingPerM: 130,       // 130₽ за метр прокладки
      
      slidingGatesCableM: 50,        // 50 метров кабеля для ворот
      septicCableM: 50,              // 50 метров кабеля для септика
      linearLightingCablePerSegment: 100,  // 100 метров кабеля на каждые 50 кв.м
      facadeLightingCablePerSegment: 50,   // 50 метров кабеля на каждые 50м периметра
    }
  }
};

export const OBJECT_TYPE_LABELS = {
  apartment: 'Квартира',
  house: 'Частный дом'
};

export const INSTALL_CLASS_LABELS = {
  basic: 'Базовый',
  optimal: 'Оптимальный',
  premium: 'Премиум'
};

export const WALL_MATERIAL_LABELS = {
  aerated_concrete: 'Газобетон',
  brick: 'Кирпич',
  concrete: 'Бетон'
};

export const WALL_MATERIAL_PRICES = {
  aerated_concrete: '150 ₽/м',
  brick: '400 ₽/м',
  concrete: '600 ₽/м'
};