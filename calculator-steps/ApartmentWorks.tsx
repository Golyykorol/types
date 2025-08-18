import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Slider } from '../ui/slider';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Info, Plus, Trash2, FileText, Hammer, Lightbulb, Cable } from 'lucide-react';
import { HouseWorkDetail } from './HouseWorks';

interface ApartmentWorksProps {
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
  icon: React.ReactNode;
  description: string;
  basePrice: number;
  unit: string;
  formula?: string;
  hasAreaMultiplier?: boolean;
  hasManualInput?: boolean;
  defaultLength?: number;
  minValue?: number;
  maxValue?: number;
}

interface CustomWork {
  id: string;
  title: string;
  quantity: number;
  unit: 'м' | 'шт' | 'м²';
  pricePerUnit: number;
}

const APARTMENT_WORK_OPTIONS: WorkOption[] = [
  {
    id: 'project',
    title: 'Проектирование электрики',
    icon: <FileText className="w-4 h-4" />,
    description: 'Разработка схем электроснабжения и щитов',
    basePrice: 350,
    unit: 'м²',
    hasAreaMultiplier: true
  },
  {
    id: 'demolition',
    title: 'Демонтаж старой проводки',
    icon: <Hammer className="w-4 h-4" />,
    description: 'Полный демонтаж существующей электропроводки',
    basePrice: 150,
    unit: 'м²',
    hasAreaMultiplier: true
  },
  {
    id: 'temp_lighting',
    title: 'Временное освещение',
    icon: <Lightbulb className="w-4 h-4" />,
    description: 'Установка временного освещения на период работ',
    basePrice: 5000,
    unit: 'комплект',
    hasManualInput: true,
    defaultLength: 1,
    minValue: 1,
    maxValue: 10
  },
  {
    id: 'input_cable',
    title: 'Замена вводного кабеля',
    icon: <Cable className="w-4 h-4" />,
    description: 'Замена вводного кабеля от этажного щита',
    basePrice: 1500,
    unit: 'м',
    hasManualInput: true,
    defaultLength: 10,
    minValue: 1,
    maxValue: 50
  }
];

export default function ApartmentWorks({ 
  selectedWorks, 
  onWorksChange, 
  area,
  onTotalChange,
  onDetailsChange,
  onExtraCableChange
}: ApartmentWorksProps) {
  const [manualValues, setManualValues] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    APARTMENT_WORK_OPTIONS.forEach(work => {
      if (work.hasManualInput && work.defaultLength) {
        initial[work.id] = work.defaultLength;
      }
    });
    return initial;
  });
  
  const [customWorks, setCustomWorks] = useState<CustomWork[]>([]);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customWorkForm, setCustomWorkForm] = useState({
    title: '',
    quantity: 1,
    unit: 'м' as 'м' | 'шт' | 'м²',
    pricePerUnit: 130
  });

  const handleWorkToggle = (workId: string) => {
    const newWorks = selectedWorks.includes(workId)
      ? selectedWorks.filter(id => id !== workId)
      : [...selectedWorks, workId];
    onWorksChange(newWorks);
  };

  const handleManualValueChange = (workId: string, value: number) => {
    setManualValues(prev => ({
      ...prev,
      [workId]: value
    }));
  };

  const calculateWorkPrice = (work: WorkOption): number => {
    if (work.hasAreaMultiplier) {
      return work.basePrice * area;
    } else if (work.hasManualInput) {
      const quantity = manualValues[work.id] || work.defaultLength || 1;
      return work.basePrice * quantity;
    }
    return work.basePrice;
  };

  const getWorkQuantity = (work: WorkOption): string => {
    if (work.hasAreaMultiplier) {
      return `${area} ${work.unit}`;
    } else if (work.hasManualInput) {
      const quantity = manualValues[work.id] || work.defaultLength || 1;
      return `${quantity} ${work.unit}`;
    }
    return `1 ${work.unit}`;
  };

  const addCustomWork = () => {
    if (customWorkForm.title && customWorkForm.quantity > 0) {
      const newWork: CustomWork = {
        id: `custom_${Date.now()}`,
        ...customWorkForm
      };
      setCustomWorks([...customWorks, newWork]);
      setCustomWorkForm({
        title: '',
        quantity: 1,
        unit: 'м',
        pricePerUnit: 130
      });
      setShowCustomForm(false);
    }
  };

  const removeCustomWork = (id: string) => {
    setCustomWorks(customWorks.filter(work => work.id !== id));
  };

  // Calculate total and send to parent
  useEffect(() => {
    let standardWorksTotal = 0;
    const details: HouseWorkDetail[] = [];
    let extraCableMeters = 0;
    
    // Calculate standard works
    selectedWorks.forEach(workId => {
      const work = APARTMENT_WORK_OPTIONS.find(w => w.id === workId);
      if (work) {
        const price = calculateWorkPrice(work);
        standardWorksTotal += price;
        
        details.push({
          id: work.id,
          title: work.title,
          quantity: getWorkQuantity(work),
          unit: work.unit,
          price: price
        });

        // Считаем дополнительную длину кабеля по метрам
        if (work.unit === 'м') {
          const qty = work.hasManualInput ? (manualValues[work.id] || work.defaultLength || 0) : 0;
          extraCableMeters += qty;
        }
      }
    });
    
    // Calculate custom works
    const customWorksTotal = customWorks.reduce((sum, work) => {
      const total = work.quantity * work.pricePerUnit;
      details.push({
        id: work.id,
        title: work.title,
        quantity: `${work.quantity} ${work.unit}`,
        unit: work.unit,
        price: total
      });
      return sum + total;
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
  }, [selectedWorks, manualValues, customWorks, area, onExtraCableChange]);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {APARTMENT_WORK_OPTIONS.map((work) => (
          <Card key={work.id} className="relative overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-start space-x-2 md:space-x-3">
                <Checkbox
                  id={work.id}
                  checked={selectedWorks.includes(work.id)}
                  onCheckedChange={() => handleWorkToggle(work.id)}
                  className="mt-1"
                />
                <div className="flex-1 space-y-2 md:space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <div className="flex items-start md:items-center space-x-2">
                      <div className="p-1.5 md:p-2 rounded-lg bg-gray-100 flex-shrink-0">
                        {work.icon}
                      </div>
                      <div className="flex-1">
                        <Label 
                          htmlFor={work.id} 
                          className="text-sm md:text-base font-medium cursor-pointer block"
                        >
                          {work.title}
                        </Label>
                        <p className="text-xs md:text-sm text-gray-600 mt-0.5">{work.description}</p>
                      </div>
                    </div>
                    <Badge className="self-start md:self-center" variant="secondary">
                      {calculateWorkPrice(work).toLocaleString('ru-RU')} ₽
                    </Badge>
                  </div>
                  
                  {selectedWorks.includes(work.id) && work.hasManualInput && (
                    <div className="ml-0 md:ml-11 space-y-2">
                      <div className="flex items-center justify-between text-xs md:text-sm">
                        <span className="text-gray-600 font-medium">Количество:</span>
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            value={manualValues[work.id] || work.defaultLength}
                            onChange={(e) => handleManualValueChange(work.id, parseInt(e.target.value) || 0)}
                            className="w-16 md:w-20 h-8 text-center"
                            min={work.minValue || 0}
                            max={work.maxValue || 999}
                          />
                          <span className="text-gray-600 min-w-[20px]">{work.unit}</span>
                        </div>
                      </div>
                      {work.maxValue && (
                        <Slider
                          value={[manualValues[work.id] || work.defaultLength || 0]}
                          onValueChange={([value]) => handleManualValueChange(work.id, value)}
                          min={work.minValue || 0}
                          max={work.maxValue}
                          step={1}
                          className="[&>span:first-child]:bg-gray-200 [&>span:first-child>span]:bg-green-500 [&_[role=slider]]:bg-green-600 [&_[role=slider]]:border-green-600 [&_[role=slider]]:shadow-md"
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Separator />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Дополнительные работы</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowCustomForm(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Добавить
          </Button>
        </div>

        {showCustomForm && (
          <Card>
            <CardContent className="p-4 space-y-4">
              <Input
                placeholder="Название работы"
                value={customWorkForm.title}
                onChange={(e) => setCustomWorkForm(prev => ({ ...prev, title: e.target.value }))}
              />
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Количество</Label>
                  <Input
                    type="number"
                    value={customWorkForm.quantity}
                    onChange={(e) => setCustomWorkForm(prev => ({ 
                      ...prev, 
                      quantity: parseInt(e.target.value) || 0 
                    }))}
                    min={1}
                  />
                </div>
                <div>
                  <Label>Единица</Label>
                  <select
                    className="w-full h-10 px-3 rounded-md border border-input bg-background"
                    value={customWorkForm.unit}
                    onChange={(e) => setCustomWorkForm(prev => ({ 
                      ...prev, 
                      unit: e.target.value as 'м' | 'шт' | 'м²' 
                    }))}
                  >
                    <option value="м">м</option>
                    <option value="шт">шт</option>
                    <option value="м²">м²</option>
                  </select>
                </div>
                <div>
                  <Label>Цена за ед.</Label>
                  <Input
                    type="number"
                    value={customWorkForm.pricePerUnit}
                    onChange={(e) => setCustomWorkForm(prev => ({ 
                      ...prev, 
                      pricePerUnit: parseInt(e.target.value) || 0 
                    }))}
                    min={0}
                  />
                </div>
              </div>
              <div className="flex space-x-2">
                <Button size="sm" onClick={addCustomWork}>Добавить</Button>
                <Button size="sm" variant="outline" onClick={() => setShowCustomForm(false)}>
                  Отмена
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {customWorks.map((work) => (
          <Card key={work.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{work.title}</h4>
                  <p className="text-sm text-gray-600">
                    {work.quantity} {work.unit} × {work.pricePerUnit} ₽ = {(work.quantity * work.pricePerUnit).toLocaleString('ru-RU')} ₽
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeCustomWork(work.id)}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
