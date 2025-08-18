/**
 * Панель расчёта модулей в электрощите
 * Интеграция с основным калькулятором
 */

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Settings, Zap, Shield, Activity, Clock, Plus, Trash2 } from 'lucide-react';

import { calcModules, debugCalcModules } from '../utils/modulesCalculator';
import { runAllTests, runValidationTests } from '../utils/modulesCalculator.test';
import {
  CalcInput,
  CalcOutput,
  ObjType,
  Package,
  Options,
  DEFAULT_MODULES_CONFIG
} from '../types/modules-calculator';

interface SmartExtra {
  id: string;
  title: string;
  modules: number;
}

export function ModulesCalculatorPanel() {
  // Состояние формы
  const [area, setArea] = useState<number>(100);
  const [objType, setObjType] = useState<ObjType>('apartment');
  const [pkg, setPkg] = useState<Package>('optimal');
  const [phase, setPhase] = useState<1 | 3>(1);
  const [spd, setSpd] = useState(false);
  const [ovp, setOvp] = useState(false);
  const [meter, setMeter] = useState(false);
  const [ats, setAts] = useState(false);
  const [smartExtras, setSmartExtras] = useState<SmartExtra[]>([]);

  // Состояние результатов
  const [result, setResult] = useState<CalcOutput | null>(null);
  const [showDebug, setShowDebug] = useState(false);

  // Мемоизированный расчёт
  const calculatedResult = useMemo(() => {
    if (area <= 0) return null;

    const input: CalcInput = {
      S: area,
      objType,
      pkg,
      opts: {
        phase,
        spd,
        ovp,
        meter,
        ats,
        smartExtras: smartExtras.length > 0 ? smartExtras.map(extra => ({
          title: extra.title,
          modules: extra.modules
        })) : undefined
      }
    };

    try {
      return calcModules(input);
    } catch (error) {
      console.error('Ошибка расчёта модулей:', error);
      return null;
    }
  }, [area, objType, pkg, phase, spd, ovp, meter, ats, smartExtras]);

  // Обновление результата при изменении расчёта
  React.useEffect(() => {
    setResult(calculatedResult);
  }, [calculatedResult]);

  // Добавление нового умного модуля
  const addSmartExtra = () => {
    const newExtra: SmartExtra = {
      id: `extra-${Date.now()}`,
      title: 'Новый модуль',
      modules: 2
    };
    setSmartExtras(prev => [...prev, newExtra]);
  };

  // Удаление умного модуля
  const removeSmartExtra = (id: string) => {
    setSmartExtras(prev => prev.filter(extra => extra.id !== id));
  };

  // Обновление умного модуля
  const updateSmartExtra = (id: string, field: 'title' | 'modules', value: string | number) => {
    setSmartExtras(prev => prev.map(extra => 
      extra.id === id 
        ? { ...extra, [field]: value }
        : extra
    ));
  };

  // Debug и тесты
  const handleDebug = () => {
    if (result && calculatedResult) {
      const input: CalcInput = {
        S: area,
        objType,
        pkg,
        opts: { phase, spd, ovp, meter, ats, smartExtras: smartExtras.length > 0 ? smartExtras : undefined }
      };
      debugCalcModules(input, result);
    }
  };

  const handleRunTests = () => {
    console.log('\n🧪 Запуск тестов калькулятора модулей...');
    const basicTestsPassed = runAllTests(false);
    const validationTestsPassed = runValidationTests();
    
    if (basicTestsPassed && validationTestsPassed) {
      console.log('\n🎉 Все тесты успешно пройдены!');
    } else {
      console.log('\n⚠️ Обнаружены проблемы в тестах');
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Расчёт модулей в электрощите
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="calculator" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calculator">Калькулятор</TabsTrigger>
            <TabsTrigger value="result">Результат</TabsTrigger>
            <TabsTrigger value="debug">Отладка</TabsTrigger>
          </TabsList>
          
          {/* Калькулятор */}
          <TabsContent value="calculator" className="space-y-6">
            {/* Основные параметры */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="area">Площадь объекта (м²)</Label>
                <Input
                  id="area"
                  type="number"
                  min="1"
                  step="1"
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value) || 0)}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Тип объекта</Label>
                <div className="flex gap-2">
                  <Button
                    variant={objType === 'apartment' ? 'default' : 'outline'}
                    onClick={() => setObjType('apartment')}
                    className="flex-1"
                  >
                    Квартира
                  </Button>
                  <Button
                    variant={objType === 'house' ? 'default' : 'outline'}
                    onClick={() => setObjType('house')}
                    className="flex-1"
                  >
                    Дом
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Пакет услуг */}
            <div className="space-y-2">
              <Label>Пакет услуг</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {(['base', 'optimal', 'premium', 'smart'] as Package[]).map(p => (
                  <Button
                    key={p}
                    variant={pkg === p ? 'default' : 'outline'}
                    onClick={() => setPkg(p)}
                    className="capitalize"
                  >
                    {p === 'base' ? 'Базовый' : 
                     p === 'optimal' ? 'Оптимальный' :
                     p === 'premium' ? 'Премиум' : 'Умный дом'}
                  </Button>
                ))}
              </div>
            </div>
            
            {/* Ввод */}
            <div className="space-y-2">
              <Label>Тип ввода</Label>
              <div className="flex gap-2">
                <Button
                  variant={phase === 1 ? 'default' : 'outline'}
                  onClick={() => setPhase(1)}
                  className="flex-1"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  1-фазный
                </Button>
                <Button
                  variant={phase === 3 ? 'default' : 'outline'}
                  onClick={() => setPhase(3)}
                  className="flex-1"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  3-фазный
                </Button>
              </div>
            </div>
            
            {/* Дополнительные опции */}
            <div className="space-y-4">
              <Label className="text-base font-semibold">Дополнительные устройства</Label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between space-x-2">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4" />
                    <Label htmlFor="spd">УЗИП (защита от импульсов)</Label>
                  </div>
                  <Switch
                    id="spd"
                    checked={spd}
                    onCheckedChange={setSpd}
                  />
                </div>
                
                <div className="flex items-center justify-between space-x-2">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4" />
                    <Label htmlFor="ovp">Защита по напряжению</Label>
                  </div>
                  <Switch
                    id="ovp"
                    checked={ovp}
                    onCheckedChange={setOvp}
                  />
                </div>
                
                <div className="flex items-center justify-between space-x-2">
                  <div className="flex items-center space-x-2">
                    <Settings className="w-4 h-4" />
                    <Label htmlFor="meter">Модульный счётчик</Label>
                  </div>
                  <Switch
                    id="meter"
                    checked={meter}
                    onCheckedChange={setMeter}
                  />
                </div>
                
                <div className="flex items-center justify-between space-x-2">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <Label htmlFor="ats">АВР (автоввод резерва)</Label>
                  </div>
                  <Switch
                    id="ats"
                    checked={ats}
                    onCheckedChange={setAts}
                  />
                </div>
              </div>
            </div>
            
            {/* Умные модули */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Модули умного дома</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addSmartExtra}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Добавить
                </Button>
              </div>
              
              {smartExtras.map(extra => (
                <div key={extra.id} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                  <Input
                    placeholder="Название модуля"
                    value={extra.title}
                    onChange={(e) => updateSmartExtra(extra.id, 'title', e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    min="1"
                    placeholder="Модули"
                    value={extra.modules}
                    onChange={(e) => updateSmartExtra(extra.id, 'modules', Number(e.target.value) || 0)}
                    className="w-20"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeSmartExtra(extra.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>
          
          {/* Результат */}
          <TabsContent value="result" className="space-y-6">
            {result ? (
              <>
                {/* Итоговый результат */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl text-center">
                      Требуется: {result.totalModules} модулей
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-blue-600">
                          {result.breakdown.baseWithoutReserve}
                        </div>
                        <div className="text-sm text-gray-500">База</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-600">
                          {result.breakdown.baseRounded}
                        </div>
                        <div className="text-sm text-gray-500">С резервом</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-orange-600">
                          {result.breakdown.addOptions}
                        </div>
                        <div className="text-sm text-gray-500">Добавки</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-purple-600">
                          {result.totalModules}
                        </div>
                        <div className="text-sm text-gray-500">Итого</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Детальная разбивка */}
                <Card>
                  <CardHeader>
                    <CardTitle>Детальная разбивка</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span>База без резерва:</span>
                      <Badge variant="secondary">{result.breakdown.baseWithoutReserve} мод.</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Резерв ({(result.breakdown.reserveFactor * 100).toFixed(0)}%):</span>
                      <Badge variant="secondary">
                        {(result.breakdown.baseWithReserve - result.breakdown.baseWithoutReserve).toFixed(1)} мод.
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>База с резервом:</span>
                      <Badge variant="secondary">{result.breakdown.baseWithReserve} мод.</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>База округлённая:</span>
                      <Badge variant="secondary">{result.breakdown.baseRounded} мод.</Badge>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span>Добавки опций:</span>
                      <Badge variant="outline">{result.breakdown.addOptions} мод.</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Предварительный итог:</span>
                      <Badge variant="outline">{result.breakdown.preRoundTotal} мод.</Badge>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold">
                      <span>Финальный результат:</span>
                      <Badge>{result.totalModules} мод.</Badge>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Пояснения */}
                <Card>
                  <CardHeader>
                    <CardTitle>Пояснения к расчёту</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1">
                      {result.notes.map((note, index) => (
                        <li key={index} className="text-sm">
                          • {note}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </>
            ) : (
              <div className="text-center py-8 text-gray-500">
                {area <= 0 ? 'Укажите площадь объекта' : 'Произошла ошибка при расчёте'}
              </div>
            )}
          </TabsContent>
          
          {/* Отладка */}
          <TabsContent value="debug" className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <Button onClick={handleDebug} disabled={!result}>
                Показать отладку в консоли
              </Button>
              <Button onClick={handleRunTests} variant="outline">
                Запустить тесты
              </Button>
              <Button 
                onClick={() => setShowDebug(!showDebug)} 
                variant="outline"
              >
                {showDebug ? 'Скрыть' : 'Показать'} отладочную информацию
              </Button>
            </div>
            
            {showDebug && result && (
              <Card>
                <CardHeader>
                  <CardTitle>Отладочная информация</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="text-xs bg-gray-100 p-3 rounded overflow-auto">
                    {JSON.stringify({
                      input: {
                        S: area,
                        objType,
                        pkg,
                        opts: { phase, spd, ovp, meter, ats, smartExtras: smartExtras.length > 0 ? smartExtras : undefined }
                      },
                      config: DEFAULT_MODULES_CONFIG,
                      result
                    }, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
