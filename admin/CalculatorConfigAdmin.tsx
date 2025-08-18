import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Separator } from '../ui/separator';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Save, 
  RefreshCw, 
  Download, 
  Upload, 
  AlertTriangle,
  CheckCircle,
  Settings,
  Calculator,
  DollarSign,
  Wrench
} from 'lucide-react';
import type { CalculatorConfigAPI } from '../../types/calculator-config';
import { calculatorConfigAPI } from '../../utils/calculatorConfigAPI';

interface CalculatorConfigAdminProps {
  onClose?: () => void;
}

export default function CalculatorConfigAdmin({ onClose }: CalculatorConfigAdminProps) {
  const [config, setConfig] = useState<CalculatorConfigAPI | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(false);

  // Загрузка текущей конфигурации
  useEffect(() => {
    loadCurrentConfig();
  }, []);

  const loadCurrentConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const configData = await calculatorConfigAPI.getCurrentConfig();
      setConfig(configData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки конфигурации');
      // Загружаем дефолтную конфигурацию
      setConfig(getDefaultConfig());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultConfig = (): CalculatorConfigAPI => ({
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    
    k_type: { house: 1.3, apartment: 1.0 },
    k_route: { floor: 0.75, ceiling: 1.0 },
    
    k_cable_per_m2: {
      basic: 0.8,
      optimal: 1.0,
      premium: 1.2,
      smart_wb: 1.25
    },
    
    alpha_sht_from_cable: {
      basic: {
        apartment: { gasobeton: 0.5, brick: 0.7, monolith: 0.8 },
        house: { gasobeton: 0.6, brick: 0.8, monolith: 0.9 }
      },
      optimal: {
        apartment: { gasobeton: 0.6, brick: 0.9, monolith: 1.0 },
        house: { gasobeton: 0.7, brick: 1.0, monolith: 1.1 }
      },
      premium: {
        apartment: { gasobeton: 0.7, brick: 1.1, monolith: 1.2 },
        house: { gasobeton: 0.8, brick: 1.2, monolith: 1.3 }
      },
      smart_wb: {
        apartment: { gasobeton: 0.8, brick: 1.3, monolith: 1.4 },
        house: { gasobeton: 0.9, brick: 1.4, monolith: 1.5 }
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
    
    base_cable_per_m2: 8.5,
    base_socket_per_m2: 0.4,
    
    price_cable_per_m: 165,
    labor_cable_per_m: 50,
    
    price_sht_per_m: {
      gasobeton: 180,
      brick: 420,
      monolith: 580
    },
    
    price_box_drill: {
      gasobeton: 280,
      brick: 350,
      monolith: 450
    },
    
    diamond_disc_price: 650,
    discs_per_project: {
      gasobeton: 1,
      brick: 2,
      monolith: 3
    },
    
    crown_68_price: 950,
    holes_per_crown: {
      gasobeton: 25,
      brick: 15,
      monolith: 8
    },
    crown_cap_for_gas_brick: 25,
    
    bur6_price: 280,
    bur6_qty: 3,
    
    niche_price_by_M: {
      "12": 3500,
      "24": 4500,
      "36": 5500,
      "48": 6500
    },
    
    panel_price_by_M: {
      "12": 12000,
      "24": 15000,
      "36": 18000,
      "48": 22000
    },
    
    consumables_base: 2200
  });

  const updateConfig = (path: string, value: any) => {
    if (!config) return;
    
    setConfig(prev => {
      if (!prev) return prev;
      
      const newConfig = { ...prev };
      const keys = path.split('.');
      let current: any = newConfig;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
    
    setIsDirty(true);
    clearMessages();
  };

  const saveConfig = async () => {
    if (!config) return;
    
    try {
      setSaving(true);
      setError(null);
      
      // Обновляем версию и timestamp
      const configToSave = {
        ...config,
        version: incrementVersion(config.version),
        timestamp: new Date().toISOString()
      };
      
      // Валидация перед сохранением
      const validation = calculatorConfigAPI.validateConfigIntegrity(configToSave);
      
      if (!validation.isValid) {
        throw new Error(`Ошибки валидации:\n${validation.errors.join('\n')}`);
      }
      
      if (validation.warnings.length > 0) {
        const proceed = confirm(
          `Обнаружены предупреждения:\n${validation.warnings.join('\n')}\n\nПродолжить сохранение?`
        );
        if (!proceed) {
          setSaving(false);
          return;
        }
      }
      
      // Сохраняем через API
      const savedConfig = await calculatorConfigAPI.saveConfig(configToSave);
      
      setConfig(savedConfig);
      setIsDirty(false);
      setSuccess('Конфигурация успешно сохранена!');
      
      // Обновляем статический файл для демонстрации
      await updateStaticConfig(savedConfig);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const updateStaticConfig = async (newConfig: CalculatorConfigAPI) => {
    // В реальном проекте это не нужно, но для демонстрации обновим файл
    try {
      // Можно добавить логику обновления статического файла
      console.log('Конфигурация обновлена:', newConfig);
    } catch (error) {
      console.warn('Не удалось обновить статический файл:', error);
    }
  };

  const incrementVersion = (version: string): string => {
    const parts = version.split('.').map(Number);
    parts[2] = (parts[2] || 0) + 1;
    return parts.join('.');
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const exportConfig = () => {
    if (!config) return;
    
    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `calculator-config-${config.version}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  const importConfig = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      setUploadProgress(true);
      setError(null);
      
      // Читаем файл как JSON
      const text = await file.text();
      const importedConfig = JSON.parse(text) as CalculatorConfigAPI;
      
      // Валидация импортированного конфига
      const validation = calculatorConfigAPI.validateConfigIntegrity(importedConfig);
      
      if (!validation.isValid) {
        throw new Error(`Ошибки в импортируемом файле:\n${validation.errors.join('\n')}`);
      }
      
      if (validation.warnings.length > 0) {
        const proceed = confirm(
          `Предупреждения в импортируемом файле:\n${validation.warnings.join('\n')}\n\nПродолжить импорт?`
        );
        if (!proceed) return;
      }
      
      // Обновляем timestamp и подтверждаем замену
      const configToImport = {
        ...importedConfig,
        timestamp: new Date().toISOString()
      };
      
      const confirmReplace = confirm(
        `Заменить текущую конфигурацию (версия ${config?.version}) на импортируемую (версия ${configToImport.version})?`
      );
      
      if (confirmReplace) {
        setConfig(configToImport);
        setIsDirty(true);
        setSuccess(`Конфигурация импортирована из файла ${file.name}`);
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка импорта файла');
    } finally {
      setUploadProgress(false);
      // Сбрасываем input
      event.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
        <h3 className="text-lg font-semibold">Загрузка конфигурации...</h3>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="p-8 text-center">
        <AlertTriangle className="w-8 h-8 mx-auto mb-4 text-red-500" />
        <h3 className="text-lg font-semibold">Ошибка загрузки конфигурации</h3>
        <Button onClick={loadCurrentConfig} className="mt-4">
          Попробовать снова
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Settings className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold">Настройки калькулятора</h1>
            <p className="text-gray-600">
              Версия: {config.version} | Обновлено: {new Date(config.timestamp).toLocaleString()}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {isDirty && (
            <Badge variant="outline" className="text-orange-600 border-orange-600">
              Есть несохраненные изменения
            </Badge>
          )}
          
          <Button variant="outline" onClick={exportConfig}>
            <Download className="w-4 h-4 mr-2" />
            Экспорт
          </Button>
          
          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={importConfig}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={uploadProgress}
            />
            <Button variant="outline" disabled={uploadProgress}>
              {uploadProgress ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-2" />
              )}
              Импорт
            </Button>
          </div>
          
          <Button variant="outline" onClick={loadCurrentConfig}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Обновить
          </Button>
          
          <Button 
            onClick={saveConfig} 
            disabled={saving || !isDirty}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Сохранить
          </Button>
        </div>
      </div>

      {/* Сообщения */}
      {error && (
        <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border border-green-300 text-green-700 px-4 py-3 rounded flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          {success}
        </div>
      )}

      {/* Основные настройки */}
      <Tabs defaultValue="coefficients" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="coefficients" className="flex items-center gap-2">
            <Calculator className="w-4 h-4" />
            Коэффициенты
          </TabsTrigger>
          <TabsTrigger value="prices" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            Цены
          </TabsTrigger>
          <TabsTrigger value="materials" className="flex items-center gap-2">
            <Wrench className="w-4 h-4" />
            Расходники
          </TabsTrigger>
          <TabsTrigger value="advanced" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Дополнительно
          </TabsTrigger>
        </TabsList>

        {/* Коэффициенты */}
        <TabsContent value="coefficients" className="space-y-6">
          {/* Базовые коэффициенты */}
          <Card>
            <CardHeader>
              <CardTitle>Базовые коэффициенты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="k_type_house">Коэффициент для дома</Label>
                  <Input
                    id="k_type_house"
                    type="number"
                    step="0.1"
                    value={config.k_type.house}
                    onChange={(e) => updateConfig('k_type.house', parseFloat(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="k_type_apartment">Коэффициент для квартиры</Label>
                  <Input
                    id="k_type_apartment"
                    type="number"
                    step="0.1"
                    value={config.k_type.apartment}
                    onChange={(e) => updateConfig('k_type.apartment', parseFloat(e.target.value))}
                  />
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="k_route_floor">Прокладка по полу</Label>
                  <Input
                    id="k_route_floor"
                    type="number"
                    step="0.01"
                    value={config.k_route.floor}
                    onChange={(e) => updateConfig('k_route.floor', parseFloat(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="k_route_ceiling">Прокладка по потолку</Label>
                  <Input
                    id="k_route_ceiling"
                    type="number"
                    step="0.01"
                    value={config.k_route.ceiling}
                    onChange={(e) => updateConfig('k_route.ceiling', parseFloat(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Коэффициенты кабеля */}
          <Card>
            <CardHeader>
              <CardTitle>Коэффициенты кабеля по пакетам</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                {Object.entries(config.k_cable_per_m2).map(([pkg, value]) => (
                  <div key={pkg}>
                    <Label htmlFor={`k_cable_${pkg}`}>{pkg}</Label>
                    <Input
                      id={`k_cable_${pkg}`}
                      type="number"
                      step="0.01"
                      value={value}
                      onChange={(e) => updateConfig(`k_cable_per_m2.${pkg}`, parseFloat(e.target.value))}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Коэффициенты подрозетников */}
          <Card>
            <CardHeader>
              <CardTitle>Коэффициенты подрозетников на м²</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(config.k_outlets_per_m2).map(([pkg, values]) => (
                <div key={pkg}>
                  <h4 className="font-semibold mb-2 capitalize">{pkg}</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`outlets_${pkg}_apartment`}>Квартира</Label>
                      <Input
                        id={`outlets_${pkg}_apartment`}
                        type="number"
                        step="0.01"
                        value={values.apartment}
                        onChange={(e) => updateConfig(`k_outlets_per_m2.${pkg}.apartment`, parseFloat(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`outlets_${pkg}_house`}>Дом</Label>
                      <Input
                        id={`outlets_${pkg}_house`}
                        type="number"
                        step="0.01"
                        value={values.house}
                        onChange={(e) => updateConfig(`k_outlets_per_m2.${pkg}.house`, parseFloat(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Цены */}
        <TabsContent value="prices" className="space-y-6">
          {/* Базовые цены */}
          <Card>
            <CardHeader>
              <CardTitle>Базовые цены материалов</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price_cable">Цена кабеля за метр (₽)</Label>
                  <Input
                    id="price_cable"
                    type="number"
                    value={config.price_cable_per_m}
                    onChange={(e) => updateConfig('price_cable_per_m', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="labor_cable">Работы с кабелем за метр (₽)</Label>
                  <Input
                    id="labor_cable"
                    type="number"
                    value={config.labor_cable_per_m}
                    onChange={(e) => updateConfig('labor_cable_per_m', parseInt(e.target.value))}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="base_cable">Базовый кабель на м²</Label>
                  <Input
                    id="base_cable"
                    type="number"
                    step="0.1"
                    value={config.base_cable_per_m2}
                    onChange={(e) => updateConfig('base_cable_per_m2', parseFloat(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="consumables_base">Базовые расходники (₽)</Label>
                  <Input
                    id="consumables_base"
                    type="number"
                    value={config.consumables_base}
                    onChange={(e) => updateConfig('consumables_base', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Цены штробления */}
          <Card>
            <CardHeader>
              <CardTitle>Цены штробления по материалам (₽/м)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(config.price_sht_per_m).map(([material, price]) => (
                  <div key={material}>
                    <Label htmlFor={`sht_${material}`}>{material}</Label>
                    <Input
                      id={`sht_${material}`}
                      type="number"
                      value={price}
                      onChange={(e) => updateConfig(`price_sht_per_m.${material}`, parseInt(e.target.value))}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Цены сверления */}
          <Card>
            <CardHeader>
              <CardTitle>Цены сверления подрозетников (₽/шт)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(config.price_box_drill).map(([material, price]) => (
                  <div key={material}>
                    <Label htmlFor={`drill_${material}`}>{material}</Label>
                    <Input
                      id={`drill_${material}`}
                      type="number"
                      value={price}
                      onChange={(e) => updateConfig(`price_box_drill.${material}`, parseInt(e.target.value))}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Расходники */}
        <TabsContent value="materials" className="space-y-6">
          {/* Расходники */}
          <Card>
            <CardHeader>
              <CardTitle>Расходные материалы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="diamond_disc_price">Цена алмазного диска (₽)</Label>
                  <Input
                    id="diamond_disc_price"
                    type="number"
                    value={config.diamond_disc_price}
                    onChange={(e) => updateConfig('diamond_disc_price', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="crown_68_price">Цена коронки 68мм (₽)</Label>
                  <Input
                    id="crown_68_price"
                    type="number"
                    value={config.crown_68_price}
                    onChange={(e) => updateConfig('crown_68_price', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="bur6_price">Цена бура 6мм (₽)</Label>
                  <Input
                    id="bur6_price"
                    type="number"
                    value={config.bur6_price}
                    onChange={(e) => updateConfig('bur6_price', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Цены щитов */}
          <Card>
            <CardHeader>
              <CardTitle>Цены щитов по модулям (₽)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                {Object.entries(config.panel_price_by_M).map(([modules, price]) => (
                  <div key={modules}>
                    <Label htmlFor={`panel_${modules}`}>{modules} модулей</Label>
                    <Input
                      id={`panel_${modules}`}
                      type="number"
                      value={price}
                      onChange={(e) => updateConfig(`panel_price_by_M.${modules}`, parseInt(e.target.value))}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Цены ниш */}
          <Card>
            <CardHeader>
              <CardTitle>Цены вырезки ниш по модулям (₽)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                {Object.entries(config.niche_price_by_M).map(([modules, price]) => (
                  <div key={modules}>
                    <Label htmlFor={`niche_${modules}`}>{modules} модулей</Label>
                    <Input
                      id={`niche_${modules}`}
                      type="number"
                      value={price}
                      onChange={(e) => updateConfig(`niche_price_by_M.${modules}`, parseInt(e.target.value))}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Дополнительно */}
        <TabsContent value="advanced" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Дополнительные настройки</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bur6_qty">Количество буров (фикс)</Label>
                  <Input
                    id="bur6_qty"
                    type="number"
                    value={config.bur6_qty}
                    onChange={(e) => updateConfig('bur6_qty', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="crown_cap">Лимит отверстий коронки (газобетон)</Label>
                  <Input
                    id="crown_cap"
                    type="number"
                    value={config.crown_cap_for_gas_brick}
                    onChange={(e) => updateConfig('crown_cap_for_gas_brick', parseInt(e.target.value))}
                  />
                </div>
              </div>
              
              <div className="mt-6">
                <h4 className="font-semibold mb-4">Количество дисков на проект</h4>
                <div className="grid grid-cols-3 gap-4">
                  {Object.entries(config.discs_per_project).map(([material, count]) => (
                    <div key={material}>
                      <Label htmlFor={`discs_${material}`}>{material}</Label>
                      <Input
                        id={`discs_${material}`}
                        type="number"
                        value={count}
                        onChange={(e) => updateConfig(`discs_per_project.${material}`, parseInt(e.target.value))}
                      />
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mt-6">
                <h4 className="font-semibold mb-4">Отверстий на коронку</h4>
                <div className="grid grid-cols-3 gap-4">
                  {Object.entries(config.holes_per_crown).map(([material, count]) => (
                    <div key={material}>
                      <Label htmlFor={`holes_${material}`}>{material}</Label>
                      <Input
                        id={`holes_${material}`}
                        type="number"
                        value={count}
                        onChange={(e) => updateConfig(`holes_per_crown.${material}`, parseInt(e.target.value))}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
