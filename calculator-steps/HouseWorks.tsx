import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Slider } from '../ui/slider';
import { 
  Zap, 
  Home, 
  Droplets, 
  Sun, 
  Lightbulb,
  Info,
  Shield,
  Plus,
  Trash2,
  FileText
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

export interface HouseWorkDetail {
  id: string;
  title: string;
  quantity: number;
  unit: string;
  price: number;
}

interface HouseWorksProps {
  selectedWorks: string[];
  onWorksChange: (works: string[]) => void;
  area: number;
  onTotalChange?: (total: number) => void;
  onDetailsChange?: (details: HouseWorkDetail[]) => void;
  onExtraCableChange?: (meters: number) => void;
}

interface WorkOption {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  basePrice: number;
  pricePerUnit?: number;
  unit?: string;
  color?: string;
  hasManualInput?: boolean;
  defaultLength?: number;
  hasAreaMultiplier?: boolean;
}

interface CustomWork {
  id: string;
  name: string;
  quantity: number;
  unit: 'м' | 'шт' | 'мод';
  pricePerUnit: number;
}

const HOUSE_WORK_OPTIONS: WorkOption[] = [
  {
    id: 'project',
    title: 'Проектирование электрики',
    description: 'Разработка схем электроснабжения и щитов',
    icon: <FileText className="w-5 h-5" />,
    basePrice: 350,
    unit: 'м²',
    color: '#6366f1',
    hasAreaMultiplier: true
  },
  {
    id: 'slidingGates',
    title: 'Откатные ворота',
    description: 'Электропривод и автоматика для откатных ворот, прокладка кабеля',
    icon: <Home className="w-5 h-5" />,
    basePrice: 1000,
    pricePerUnit: 130,
    unit: 'м',
    color: '#3b82f6',
    hasManualInput: true,
    defaultLength: 30
  },
  {
    id: 'septic',
    title: 'Септик/насосная станция',
    description: 'Подключение септика или насосной станции с прокладкой кабеля',
    icon: <Droplets className="w-5 h-5" />,
    basePrice: 1000,
    pricePerUnit: 130,
    unit: 'м',
    color: '#06b6d4',
    hasManualInput: true,
    defaultLength: 30
  },
  {
    id: 'facadeLighting',
    title: 'Фасадное освещение',
    description: 'Архитектурная подсветка фасада дома',
    icon: <Sun className="w-5 h-5" />,
    basePrice: 1000,
    pricePerUnit: 130,
    unit: 'м',
    color: '#f59e0b',
    hasManualInput: true,
    defaultLength: 40
  },
  {
    id: 'linearLighting',
    title: 'Линейная подсветка',
    description: 'LED-подсветка дорожек и территории',
    icon: <Lightbulb className="w-5 h-5" />,
    basePrice: 1000,
    pricePerUnit: 130,
    unit: 'м',
    color: '#8b5cf6',
    hasManualInput: true,
    defaultLength: 20
  },
  {
    id: 'generator',
    title: 'Подключение генератора + АВР',
    description: 'Установка автоматического ввода резерва для генератора',
    icon: <Zap className="w-5 h-5" />,
    basePrice: 1000,
    pricePerUnit: 500,
    unit: 'кВт',
    color: '#dc2626',
    hasManualInput: true,
    defaultLength: 10
  },
  {
    id: 'grounding',
    title: 'Модульное заземление',
    description: 'Забивание модульного заземления',
    icon: <Shield className="w-5 h-5" />,
    basePrice: 1000,
    pricePerUnit: 3000,
    unit: 'штыри (по 1.5м)',
    color: '#10b981',
    hasManualInput: true,
    defaultLength: 4
  }
];

export default function HouseWorks({ selectedWorks, onWorksChange, area, onTotalChange, onDetailsChange, onExtraCableChange }: HouseWorksProps) {
  // Состояние для ручных значений количества
  const [manualValues, setManualValues] = useState<Record<string, number>>(() => {
    const defaults: Record<string, number> = {};
    HOUSE_WORK_OPTIONS.forEach(work => {
      if (work.hasManualInput) {
        if (work.defaultLength !== undefined) {
          defaults[work.id] = work.defaultLength;
        } else if (work.id === 'facadeLighting') {
          defaults[work.id] = Math.round(Math.sqrt(area) * 4);
        } else if (work.id === 'linearLighting') {
          defaults[work.id] = Math.round(Math.sqrt(area) * 2);
        }
      }
    });
    return defaults;
  });

  // Состояние для кастомных работ
  const [customWorks, setCustomWorks] = useState<CustomWork[]>([]);
  const [showCustomForm, setShowCustomForm] = useState(false);

  const handleWorkToggle = (workId: string) => {
    if (selectedWorks.includes(workId)) {
      onWorksChange(selectedWorks.filter(id => id !== workId));
    } else {
      onWorksChange([...selectedWorks, workId]);
    }
  };

  const calculateWorkPrice = (work: WorkOption): number => {
    if (work.hasAreaMultiplier) {
      // Для проектирования: цена за м² умножается на площадь
      return work.basePrice * area;
    }
    if (work.hasManualInput && work.pricePerUnit) {
      const quantity = manualValues[work.id] || 0;
      // Простая формула: базовая цена + количество * цена за единицу
      return work.basePrice + (work.pricePerUnit * quantity);
    }
    return work.basePrice;
  };

  // Рассчитываем общую сумму и детали дополнительных работ
  React.useEffect(() => {
    const details: HouseWorkDetail[] = [];
    let extraCableMeters = 0;
    
    // Стандартные работы
    const standardWorksTotal = selectedWorks.reduce((sum, workId) => {
      const work = HOUSE_WORK_OPTIONS.find(w => w.id === workId);
      if (work) {
        const price = calculateWorkPrice(work);
        const quantity = work.hasAreaMultiplier 
          ? area 
          : work.hasManualInput 
            ? (manualValues[work.id] || 0) 
            : 1;
        
        details.push({
          id: work.id,
          title: work.title,
          quantity: quantity,
          unit: work.unit || 'шт',
          price: price
        });

        // Если работа задаётся в метрах, считаем это дополнительным кабелем
        if (work.unit === 'м' && typeof quantity === 'number') {
          extraCableMeters += quantity;
        }
        
        return sum + price;
      }
      return sum;
    }, 0);
    
    // Кастомные работы
    const customWorksTotal = customWorks.reduce((sum, work) => {
      details.push({
        id: work.id,
        title: work.name,
        quantity: work.quantity,
        unit: work.unit,
        price: work.quantity * work.pricePerUnit
      });
      return sum + (work.quantity * work.pricePerUnit);
    }, 0);
    
    const total = standardWorksTotal + customWorksTotal;
    
    if (onTotalChange) {
      onTotalChange(total);
    }
    
    if (onDetailsChange) {
      onDetailsChange(details);
    }

    if (onExtraCableChange) {
      onExtraCableChange(extraCableMeters);
    }
  }, [selectedWorks, customWorks, manualValues, onTotalChange, onDetailsChange, onExtraCableChange, area]);

  const getWorkFormula = (work: WorkOption): string => {
    if (work.hasManualInput && work.pricePerUnit) {
      const quantity = manualValues[work.id] || 0;
      
      switch (work.id) {
        case 'facadeLighting':
        case 'linearLighting':
          return `${work.basePrice} ₽ + ${work.pricePerUnit} ₽/м × ${quantity} м = ${calculateWorkPrice(work).toLocaleString('ru-RU')} ₽`;
        
        case 'slidingGates':
        case 'septic':
          const extraLength = Math.max(0, quantity - 30);
          if (extraLength > 0) {
            return `${work.basePrice} ₽ (30м) + ${work.pricePerUnit} ₽/м × ${extraLength} м = ${calculateWorkPrice(work).toLocaleString('ru-RU')} ₽`;
          }
          return `${work.basePrice} ₽ (включает ${quantity}м кабеля)`;
        
        case 'grounding':
          const extraRods = Math.max(0, quantity - 2);
          if (extraRods > 0) {
            return `${work.basePrice} ₽ (6м) + ${work.pricePerUnit} ₽ × ${extraRods} шт = ${calculateWorkPrice(work).toLocaleString('ru-RU')} ₽`;
          }
          return `${work.basePrice} ₽ (комплект ${quantity * 3}м)`;
        
        default:
          return `${work.basePrice} ₽`;
      }
    }
    
    if (work.id === 'generator') {
      return `${work.basePrice} ₽`;
    }
    
    return '';
  };

  return (
    <Card className="shadow-md border-2">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" />
          8. Дополнительные работы для дома
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="w-4 h-4 text-gray-500 cursor-help" />
            </TooltipTrigger>
            <TooltipContent>
              <p className="max-w-xs">Специальные электромонтажные работы для частных домов</p>
            </TooltipContent>
          </Tooltip>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {HOUSE_WORK_OPTIONS.map((work) => {
          const isSelected = selectedWorks.includes(work.id);
          const price = calculateWorkPrice(work);
          
          return (
            <Card 
              key={work.id}
              className={`p-4 cursor-pointer transition-all duration-200 ${
                isSelected 
                  ? 'ring-2 shadow-lg' 
                  : 'hover:shadow-md'
              }`}
              style={{
                backgroundColor: isSelected ? `${work.color}10` : undefined,
                borderColor: isSelected ? work.color : undefined
              }}
              onClick={() => handleWorkToggle(work.id)}
            >
              <div className="flex items-start gap-2 md:gap-3">
                <Checkbox
                  id={work.id}
                  checked={isSelected}
                  onCheckedChange={() => handleWorkToggle(work.id)}
                  className="mt-1 flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-1">
                    <div className="flex items-start md:items-center gap-2 min-w-0">
                      <div style={{ color: work.color }} className="flex-shrink-0">
                        {work.icon}
                      </div>
                      <Label 
                        htmlFor={work.id} 
                        className="text-sm md:text-base font-semibold cursor-pointer break-words"
                      >
                        {work.title}
                      </Label>
                    </div>
                    <Badge 
                      variant={isSelected ? "default" : "secondary"}
                      style={{ 
                        backgroundColor: isSelected ? work.color : undefined,
                        color: isSelected ? 'white' : undefined
                      }}
                      className="flex-shrink-0 self-start md:self-center"
                    >
                      {new Intl.NumberFormat('ru-RU', {
                        style: 'currency',
                        currency: 'RUB',
                        minimumFractionDigits: 0,
                      }).format(price)}
                    </Badge>
                  </div>
                  <p className="text-xs md:text-sm text-gray-600">
                    {work.description}
                  </p>
                  
                  {work.hasManualInput && (
                    <div className="mt-3 md:mt-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs md:text-sm font-medium">Количество:</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            max="500"
                            step="1"
                            value={manualValues[work.id] || 0}
                            onChange={(e) => {
                              const value = Math.max(0, Math.min(500, parseInt(e.target.value) || 0));
                              setManualValues(prev => ({ ...prev, [work.id]: value }));
                            }}
                            className="w-16 md:w-20 h-8 text-center text-sm"
                            onClick={(e) => e.stopPropagation()}
                          />
                          <span className="text-xs md:text-sm text-gray-600 min-w-[30px]">{work.unit}</span>
                        </div>
                      </div>
                      <Slider
                        value={[manualValues[work.id] || 0]}
                        onValueChange={([value]) => {
                          setManualValues(prev => ({ ...prev, [work.id]: value }));
                        }}
                        min={0}
                        max={work.id === 'grounding' ? 20 : 500}
                        step={1}
                        className="w-full [&>span:first-child]:bg-gray-200 [&>span:first-child>span]:bg-green-500 [&_[role=slider]]:bg-green-600 [&_[role=slider]]:border-green-600 [&_[role=slider]]:shadow-md"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  )}
                  
                  <p className="text-xs text-gray-500 mt-2 pl-7 md:pl-0">
                    Включает работы и материалы
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
        
        {/* Кастомные работы */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-3">
            <Label className="text-base font-semibold">Дополнительные работы</Label>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowCustomForm(true)}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Добавить
            </Button>
          </div>

          {showCustomForm && (
            <Card className="p-4 mb-4 bg-gray-50">
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const newWork: CustomWork = {
                  id: `custom-${Date.now()}`,
                  name: formData.get('name') as string,
                  quantity: parseInt(formData.get('quantity') as string) || 0,
                  unit: formData.get('unit') as 'м' | 'шт' | 'мод',
                  pricePerUnit: parseInt(formData.get('price') as string) || 0
                };
                setCustomWorks([...customWorks, newWork]);
                setShowCustomForm(false);
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    name="name"
                    placeholder="Название работы"
                    required
                  />
                  <div className="flex gap-2">
                    <Input
                      name="quantity"
                      type="number"
                      placeholder="Кол-во"
                      className="w-24"
                      required
                    />
                    <select
                      name="unit"
                      className="px-3 py-2 border rounded-md"
                      required
                    >
                      <option value="м">м</option>
                      <option value="шт">шт</option>
                      <option value="мод">мод</option>
                    </select>
                    <Input
                      name="price"
                      type="number"
                      placeholder="Цена за ед."
                      defaultValue="130"
                      className="w-32"
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button type="submit" size="sm">Добавить</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setShowCustomForm(false)}>
                    Отмена
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {customWorks.map((work) => (
            <Card key={work.id} className="p-3 mb-2">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <span className="font-medium">{work.name}</span>
                  <span className="text-sm text-gray-600 ml-2">
                    {work.quantity} {work.unit} × {work.pricePerUnit} ₽ = {(work.quantity * work.pricePerUnit).toLocaleString('ru-RU')} ₽
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setCustomWorks(customWorks.filter(w => w.id !== work.id))}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {(selectedWorks.length > 0 || customWorks.length > 0) && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">
                Выбрано работ: {selectedWorks.length + customWorks.length}
              </span>
              <span className="text-sm font-bold text-blue-700">
                Сумма: {new Intl.NumberFormat('ru-RU', {
                  style: 'currency',
                  currency: 'RUB',
                  minimumFractionDigits: 0,
                }).format(
                  selectedWorks.reduce((sum, workId) => {
                    const work = HOUSE_WORK_OPTIONS.find(w => w.id === workId);
                    return sum + (work ? calculateWorkPrice(work) : 0);
                  }, 0) +
                  customWorks.reduce((sum, work) => sum + (work.quantity * work.pricePerUnit), 0)
                )}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
