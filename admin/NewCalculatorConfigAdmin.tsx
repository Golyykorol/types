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
  Wrench,
  Plus,
  Trash2
} from 'lucide-react';
import type { CalculatorConfigAPI, AreaRanges } from '../../types/calculator-config';
import { calculatorConfigAPI } from '../../utils/calculatorConfigAPI';
import { validateAreaRanges, createDefaultAreaRanges } from '../../utils/calculatorFormulas';
import { getNichePrices, updateNichePrices, NichePrices } from '../../utils/nichePricesAPI';

interface NewCalculatorConfigAdminProps {
  onClose?: () => void;
}

export default function NewCalculatorConfigAdmin({ onClose }: NewCalculatorConfigAdminProps) {
  const [config, setConfig] = useState<CalculatorConfigAPI | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(false);
  const [nichePrices, setNichePrices] = useState<NichePrices | null>(null);

  // Загрузка текущей конфигурации
  useEffect(() => {
    loadCurrentConfig();
  }, []);

  // Нормализация конфига из API: дополняем отсутствующие поля дефолтами
  const normalizeConfig = (data: any): CalculatorConfigAPI => {
    const def = getDefaultConfig();

    // Вспомогатели
    const ensureAreaRanges = (src: any): AreaRanges => ({
      ...(def.k_cable_per_m2.basic),
      ...(src || {})
    });

    const ensurePkg = (src: any) => ({
      basic: ensureAreaRanges(src?.basic),
      optimal: ensureAreaRanges(src?.optimal),
      premium: ensureAreaRanges(src?.premium),
      smart_wb: ensureAreaRanges(src?.smart_wb)
    });

    const ensureOutMod = (src: any) => ({
      basic: { apartment: src?.basic?.apartment ?? def.k_outlets_per_m2.basic.apartment, house: src?.basic?.house ?? def.k_outlets_per_m2.basic.house },
      optimal: { apartment: src?.optimal?.apartment ?? def.k_outlets_per_m2.optimal.apartment, house: src?.optimal?.house ?? def.k_outlets_per_m2.optimal.house },
      premium: { apartment: src?.premium?.apartment ?? def.k_outlets_per_m2.premium.apartment, house: src?.premium?.house ?? def.k_outlets_per_m2.premium.house },
      smart_wb: { apartment: src?.smart_wb?.apartment ?? def.k_outlets_per_m2.smart_wb.apartment, house: src?.smart_wb?.house ?? def.k_outlets_per_m2.smart_wb.house }
    });

    const ensureAlpha = (src: any) => ({
      basic: {
        apartment: { gas: src?.basic?.apartment?.gas ?? def.alpha_sht_from_cable.basic.apartment.gas, brick: src?.basic?.apartment?.brick ?? def.alpha_sht_from_cable.basic.apartment.brick, mono: src?.basic?.apartment?.mono ?? def.alpha_sht_from_cable.basic.apartment.mono },
        house: { gas: src?.basic?.house?.gas ?? def.alpha_sht_from_cable.basic.house.gas, brick: src?.basic?.house?.brick ?? def.alpha_sht_from_cable.basic.house.brick, mono: src?.basic?.house?.mono ?? def.alpha_sht_from_cable.basic.house.mono }
      },
      optimal: {
        apartment: { gas: src?.optimal?.apartment?.gas ?? def.alpha_sht_from_cable.optimal.apartment.gas, brick: src?.optimal?.apartment?.brick ?? def.alpha_sht_from_cable.optimal.apartment.brick, mono: src?.optimal?.apartment?.mono ?? def.alpha_sht_from_cable.optimal.apartment.mono },
        house: { gas: src?.optimal?.house?.gas ?? def.alpha_sht_from_cable.optimal.house.gas, brick: src?.optimal?.house?.brick ?? def.alpha_sht_from_cable.optimal.house.brick, mono: src?.optimal?.house?.mono ?? def.alpha_sht_from_cable.optimal.house.mono }
      },
      premium: {
        apartment: { gas: src?.premium?.apartment?.gas ?? def.alpha_sht_from_cable.premium.apartment.gas, brick: src?.premium?.apartment?.brick ?? def.alpha_sht_from_cable.premium.apartment.brick, mono: src?.premium?.apartment?.mono ?? def.alpha_sht_from_cable.premium.apartment.mono },
        house: { gas: src?.premium?.house?.gas ?? def.alpha_sht_from_cable.premium.house.gas, brick: src?.premium?.house?.brick ?? def.alpha_sht_from_cable.premium.house.brick, mono: src?.premium?.house?.mono ?? def.alpha_sht_from_cable.premium.house.mono }
      },
      smart_wb: {
        apartment: { gas: src?.smart_wb?.apartment?.gas ?? def.alpha_sht_from_cable.smart_wb.apartment.gas, brick: src?.smart_wb?.apartment?.brick ?? def.alpha_sht_from_cable.smart_wb.apartment.brick, mono: src?.smart_wb?.apartment?.mono ?? def.alpha_sht_from_cable.smart_wb.apartment.mono },
        house: { gas: src?.smart_wb?.house?.gas ?? def.alpha_sht_from_cable.smart_wb.house.gas, brick: src?.smart_wb?.house?.brick ?? def.alpha_sht_from_cable.smart_wb.house.brick, mono: src?.smart_wb?.house?.mono ?? def.alpha_sht_from_cable.smart_wb.house.mono }
      }
    });

    // niche_price_by_M может прийти в старом формате {"12": 3500, ...}
    const ensureNiche = (src: any) => {
      if (!src || typeof src !== 'object') return def.niche_price_by_M;
      if ('gas' in src || 'brick' in src || 'mono' in src) {
        return {
          gas: { ...(def.niche_price_by_M as any).gas, ...(src.gas || {}) },
          brick: { ...(def.niche_price_by_M as any).brick, ...(src.brick || {}) },
          mono: { ...(def.niche_price_by_M as any).mono, ...(src.mono || {}) }
        } as any;
      }
      // Старый плоский формат – применим к кирпичу
      return {
        gas: { ...(def.niche_price_by_M as any).gas },
        brick: { ...(def.niche_price_by_M as any).brick, ...src },
        mono: { ...(def.niche_price_by_M as any).mono }
      } as any;
    };

    const normalized: CalculatorConfigAPI = {
      version: String(data?.version || def.version),
      timestamp: String(data?.timestamp || new Date().toISOString()),
      k_type: { apartment: Number(data?.k_type?.apartment ?? def.k_type.apartment), house: Number(data?.k_type?.house ?? def.k_type.house) },
      k_route: { floor: Number(data?.k_route?.floor ?? def.k_route.floor), ceiling: Number(data?.k_route?.ceiling ?? def.k_route.ceiling) },
      k_cable_per_m2: ensurePkg(data?.k_cable_per_m2),
      alpha_sht_from_cable: ensureAlpha(data?.alpha_sht_from_cable),
      k_outlets_per_m2: ensureOutMod(data?.k_outlets_per_m2),
      k_modules_per_m2: ensureOutMod(data?.k_modules_per_m2),
      M_allowed: Array.isArray(data?.M_allowed) && data.M_allowed.length ? data.M_allowed : def.M_allowed,
      price_cable_per_m: Number(data?.price_cable_per_m ?? def.price_cable_per_m),
      labor_cable_per_m: Number(data?.labor_cable_per_m ?? def.labor_cable_per_m),
      price_sht_per_m: { gas: Number(data?.price_sht_per_m?.gas ?? def.price_sht_per_m.gas), brick: Number(data?.price_sht_per_m?.brick ?? def.price_sht_per_m.brick), mono: Number(data?.price_sht_per_m?.mono ?? def.price_sht_per_m.mono) },
      price_box_drill: { gas: Number(data?.price_box_drill?.gas ?? def.price_box_drill.gas), brick: Number(data?.price_box_drill?.brick ?? def.price_box_drill.brick), mono: Number(data?.price_box_drill?.mono ?? def.price_box_drill.mono) },
      diamond_disc_price: Number(data?.diamond_disc_price ?? def.diamond_disc_price),
      discs_gas_fixed: Number(data?.discs_gas_fixed ?? def.discs_gas_fixed),
      discs_brick_pairs_per_100m: Number(data?.discs_brick_pairs_per_100m ?? def.discs_brick_pairs_per_100m),
      discs_mono_pairs_per_50m: Number(data?.discs_mono_pairs_per_50m ?? def.discs_mono_pairs_per_50m),
      crown_68_price: Number(data?.crown_68_price ?? def.crown_68_price),
      holes_per_crown: { gas: Number(data?.holes_per_crown?.gas ?? def.holes_per_crown.gas), brick: Number(data?.holes_per_crown?.brick ?? def.holes_per_crown.brick), mono: Number(data?.holes_per_crown?.mono ?? def.holes_per_crown.mono) },
      crown_cap_for_gas_brick: Number(data?.crown_cap_for_gas_brick ?? def.crown_cap_for_gas_brick),
      bur6_price: Number(data?.bur6_price ?? def.bur6_price),
      bur6_qty: Number(data?.bur6_qty ?? def.bur6_qty),
      panel_price_by_M: { ...def.panel_price_by_M, ...(data?.panel_price_by_M || {}) },
      niche_price_by_M: ensureNiche(data?.niche_price_by_M),
      assembly_rate_per_module: Number(data?.assembly_rate_per_module ?? 650),
      assembly_min_fee: Number(data?.assembly_min_fee ?? 0)
    };

    return normalized;
  };

  const loadCurrentConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const configData = await calculatorConfigAPI.getCurrentConfig();
      setConfig(normalizeConfig(configData));
      
      // Проверяем, откуда была загружена конфигурация
      const isFromCache = localStorage.getItem('calculator_config_cache');
      if (isFromCache && !window.location.pathname.includes('/api/config/latest')) {
        setSuccess('Конфигурация загружена из локального кэша (API недоступен)');
      }
      
      // Load niche prices from database
      const prices = await getNichePrices();
      setNichePrices(prices);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки конфигурации');
      setConfig(getDefaultConfig());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultConfig = (): CalculatorConfigAPI => ({
    version: "2.0.0",
    timestamp: new Date().toISOString(),
    
    k_type: { apartment: 1.0, house: 1.3 },
    k_route: { floor: 0.75, ceiling: 1.0 },
    
    k_cable_per_m2: {
      basic: createDefaultAreaRanges(),
      optimal: createDefaultAreaRanges(),
      premium: createDefaultAreaRanges(),
      smart_wb: createDefaultAreaRanges()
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
      gas: {
        "12": 2500, "24": 3000, "36": 3500, "48": 4000,
        "72": 5000, "96": 6000, "120": 7000, "144": 8000,
        "160": 8500, "180": 9500, "200": 10500, "215": 11000, "240": 12000
      },
      brick: {
        "12": 3500, "24": 4500, "36": 5500, "48": 6500,
        "72": 8000, "96": 9500, "120": 11000, "144": 12500,
        "160": 13500, "180": 15000, "200": 16500, "215": 17500, "240": 19000
      },
      mono: {
        "12": 5000, "24": 6500, "36": 8000, "48": 9500,
        "72": 12000, "96": 14500, "120": 17000, "144": 19500,
        "160": 21000, "180": 23500, "200": 26000, "215": 27500, "240": 30000
      }
    }
  });

  const updateConfig = (path: string, value: any) => {
    if (!config) return;
    
    setConfig(prev => {
      if (!prev) return prev;
      
      const newConfig = { ...prev };
      const keys = path.split('.');
      let current: any = newConfig;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
    
    setIsDirty(true);
    clearMessages();
  };

  const updateAreaRange = (pkg: string, range: string, value: number) => {
    if (!config) return;
    
    setConfig(prev => {
      if (!prev) return prev;
      
      const newConfig = { ...prev };
      if (!newConfig.k_cable_per_m2[pkg]) {
        newConfig.k_cable_per_m2[pkg] = {};
      }
      newConfig.k_cable_per_m2[pkg][range] = value;
      return newConfig;
    });
    
    setIsDirty(true);
  };

  const addAreaRange = (pkg: string) => {
    const newRange = prompt('Введите диапазон (например, "301-400" или "401+"):');
    if (!newRange) return;
    
    const coefficient = parseFloat(prompt('Введите коэффициент:') || '1.0');
    if (isNaN(coefficient)) return;
    
    updateAreaRange(pkg, newRange, coefficient);
  };

  const removeAreaRange = (pkg: string, range: string) => {
    if (!config) return;
    
    if (confirm(`Удалить диапазон ${range}?`)) {
      setConfig(prev => {
        if (!prev) return prev;
        
        const newConfig = { ...prev };
        delete newConfig.k_cable_per_m2[pkg][range];
        return newConfig;
      });
      
      setIsDirty(true);
    }
  };

  const saveConfig = async () => {
    if (!config) return;
    
    try {
      setSaving(true);
      setError(null);
      
      // Валидация диапазонов площади
      for (const [pkg, ranges] of Object.entries(config.k_cable_per_m2)) {
        const validation = validateAreaRanges(ranges as AreaRanges);
        if (!validation.isValid) {
          throw new Error(`Ошибки в диапазонах для пакета ${pkg}:\n${validation.errors.join('\n')}`);
        }
      }
      
      const configToSave = {
        ...config,
        version: incrementVersion(config.version),
        timestamp: new Date().toISOString()
      };
      
      const savedConfig = await calculatorConfigAPI.saveConfig(configToSave);
      
      // Save niche prices to database
      if (nichePrices) {
        const nichePricesUpdated = await updateNichePrices(nichePrices);
        if (!nichePricesUpdated) {
          console.warn('⚠️ Failed to update niche prices in database, but config saved');
        }
      }
      
      setConfig(savedConfig);
      setIsDirty(false);
      setSuccess('Конфигурация сохранена в Supabase! Изменения активны на сайте.');
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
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
            <h1 className="text-2xl font-bold">Настройки калькулятора v2.0</h1>
            <div className="flex items-center gap-4">
              <p className="text-gray-600">
                Версия: {config.version} | Обновлено: {new Date(config.timestamp).toLocaleString()}
              </p>
              <div className="flex items-center gap-2 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                Supabase Database
              </div>
            </div>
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

      {/* Статус работы */}
      <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded flex items-center gap-2">
        <CheckCircle className="w-5 h-5" />
        <div>
          <strong>Режим работы:</strong> Supabase Database
          <p className="text-sm mt-1">
            Настройки загружаются и сохраняются в базе данных Supabase. Изменения синхронизируются с калькулятором на сайте.
          </p>
        </div>
      </div>

      <Tabs defaultValue="cable-coeffs" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="cable-coeffs">Кабель</TabsTrigger>
          <TabsTrigger value="coefficients">Коэффициенты</TabsTrigger>
          <TabsTrigger value="stroba">Штроба</TabsTrigger>
          <TabsTrigger value="prices">Цены</TabsTrigger>
          <TabsTrigger value="materials">Расходники</TabsTrigger>
          <TabsTrigger value="advanced">Модули</TabsTrigger>
          <TabsTrigger value="assembly">Сборка</TabsTrigger>
        </TabsList>

        {/* Коэффициенты кабеля по площади */}
        <TabsContent value="cable-coeffs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Коэффициенты кабеля по пакетам и площади</CardTitle>
              <p className="text-sm text-gray-600">Формула: L_cable = S × k_area × k_route</p>
            </CardHeader>
            <CardContent className="space-y-6">
              {Object.entries(config.k_cable_per_m2).map(([pkg, ranges]) => (
                <Card key={pkg} className="border-2">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg capitalize flex items-center justify-between">
                      {pkg}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addAreaRange(pkg)}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Добавить диапазон
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      {Object.entries(ranges as AreaRanges).map(([range, coefficient]) => (
                        <div key={range} className="flex items-center gap-2">
                          <Label className="text-sm w-20">{range} м²:</Label>
                          <Input
                            type="number"
                            step="0.1"
                            value={coefficient}
                            onChange={(e) => updateAreaRange(pkg, range, parseFloat(e.target.value))}
                            className="flex-1"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeAreaRange(pkg, range)}
                            className="p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Остальные коэффициенты */}
        <TabsContent value="coefficients" className="space-y-6">
          {/* Базовые коэффициенты */}
          <Card>
            <CardHeader>
              <CardTitle>Базовые коэффициенты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Коэффициент для дома (финальный)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={config.k_type.house}
                    onChange={(e) => updateConfig('k_type.house', parseFloat(e.target.value))}
                  />
                </div>
                <div>
                  <Label>Коэффициент для квартиры (финальный)</Label>
                  <Input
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
                  <Label>Прокладка по полу</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={config.k_route.floor}
                    onChange={(e) => updateConfig('k_route.floor', parseFloat(e.target.value))}
                  />
                </div>
                <div>
                  <Label>Прокладка по потолку</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={config.k_route.ceiling}
                    onChange={(e) => updateConfig('k_route.ceiling', parseFloat(e.target.value))}
                  />
                </div>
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
                      <Label>Квартира</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={values.apartment}
                        onChange={(e) => updateConfig(`k_outlets_per_m2.${pkg}.apartment`, parseFloat(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label>Дом</Label>
                      <Input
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

          {/* Коэффициенты модулей */}
          <Card>
            <CardHeader>
              <CardTitle>Коэффициенты модулей на м²</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(config.k_modules_per_m2).map(([pkg, values]) => (
                <div key={pkg}>
                  <h4 className="font-semibold mb-2 capitalize">{pkg}</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Квартира</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={values.apartment}
                        onChange={(e) => updateConfig(`k_modules_per_m2.${pkg}.apartment`, parseFloat(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label>Дом</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={values.house}
                        onChange={(e) => updateConfig(`k_modules_per_m2.${pkg}.house`, parseFloat(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Коэффициенты штробы */}
        <TabsContent value="stroba" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-5 h-5" />
                Коэффициенты штробы (alpha_sht_from_cable)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {config && (
                <>
                  {/* Basic */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">Basic</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-3">
                        <Label className="font-medium">Квартира</Label>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Газобетон:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.basic?.apartment?.gas || 0.5}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    basic: {
                                      ...prev.alpha_sht_from_cable?.basic,
                                      apartment: {
                                        ...prev.alpha_sht_from_cable?.basic?.apartment,
                                        gas: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Кирпич:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.basic?.apartment?.brick || 0.7}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    basic: {
                                      ...prev.alpha_sht_from_cable?.basic,
                                      apartment: {
                                        ...prev.alpha_sht_from_cable?.basic?.apartment,
                                        brick: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Монолит:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.basic?.apartment?.mono || 0.8}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    basic: {
                                      ...prev.alpha_sht_from_cable?.basic,
                                      apartment: {
                                        ...prev.alpha_sht_from_cable?.basic?.apartment,
                                        mono: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <Label className="font-medium">Дом</Label>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Газобетон:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.basic?.house?.gas || 0.6}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    basic: {
                                      ...prev.alpha_sht_from_cable?.basic,
                                      house: {
                                        ...prev.alpha_sht_from_cable?.basic?.house,
                                        gas: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Кирпич:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.basic?.house?.brick || 0.8}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    basic: {
                                      ...prev.alpha_sht_from_cable?.basic,
                                      house: {
                                        ...prev.alpha_sht_from_cable?.basic?.house,
                                        brick: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Монолит:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.basic?.house?.mono || 0.9}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    basic: {
                                      ...prev.alpha_sht_from_cable?.basic,
                                      house: {
                                        ...prev.alpha_sht_from_cable?.basic?.house,
                                        mono: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Optimal */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">Optimal</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-3">
                        <Label className="font-medium">Квартира</Label>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Газобетон:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.optimal?.apartment?.gas || 0.6}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    optimal: {
                                      ...prev.alpha_sht_from_cable?.optimal,
                                      apartment: {
                                        ...prev.alpha_sht_from_cable?.optimal?.apartment,
                                        gas: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Кирпич:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.optimal?.apartment?.brick || 0.9}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    optimal: {
                                      ...prev.alpha_sht_from_cable?.optimal,
                                      apartment: {
                                        ...prev.alpha_sht_from_cable?.optimal?.apartment,
                                        brick: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Монолит:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.optimal?.apartment?.mono || 1.0}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    optimal: {
                                      ...prev.alpha_sht_from_cable?.optimal,
                                      apartment: {
                                        ...prev.alpha_sht_from_cable?.optimal?.apartment,
                                        mono: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <Label className="font-medium">Дом</Label>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Газобетон:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.optimal?.house?.gas || 0.7}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    optimal: {
                                      ...prev.alpha_sht_from_cable?.optimal,
                                      house: {
                                        ...prev.alpha_sht_from_cable?.optimal?.house,
                                        gas: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Кирпич:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.optimal?.house?.brick || 1.0}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    optimal: {
                                      ...prev.alpha_sht_from_cable?.optimal,
                                      house: {
                                        ...prev.alpha_sht_from_cable?.optimal?.house,
                                        brick: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="w-16">Монолит:</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={config.alpha_sht_from_cable?.optimal?.house?.mono || 1.1}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                setConfig(prev => prev ? {
                                  ...prev,
                                  alpha_sht_from_cable: {
                                    ...prev.alpha_sht_from_cable,
                                    optimal: {
                                      ...prev.alpha_sht_from_cable?.optimal,
                                      house: {
                                        ...prev.alpha_sht_from_cable?.optimal?.house,
                                        mono: value
                                      }
                                    }
                                  }
                                } : null);
                                setIsDirty(true);
                              }}
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Premium */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">Premium</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-3">
                        <Label className="font-medium">Квартира</Label>
                        <div className="space-y-2">
                          {['gas', 'brick', 'mono'].map((material, idx) => (
                            <div key={material} className="flex items-center gap-2">
                              <Label className="w-16 capitalize">{material === 'gas' ? 'Газобетон' : material === 'brick' ? 'Кирпич' : 'Монолит'}:</Label>
                              <Input
                                type="number"
                                step="0.1"
                                value={config.alpha_sht_from_cable?.premium?.apartment?.[material as keyof typeof config.alpha_sht_from_cable.premium.apartment] || [0.7, 1.1, 1.2][idx]}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  setConfig(prev => prev ? {
                                    ...prev,
                                    alpha_sht_from_cable: {
                                      ...prev.alpha_sht_from_cable,
                                      premium: {
                                        ...prev.alpha_sht_from_cable?.premium,
                                        apartment: {
                                          ...prev.alpha_sht_from_cable?.premium?.apartment,
                                          [material]: value
                                        }
                                      }
                                    }
                                  } : null);
                                  setIsDirty(true);
                                }}
                                className="flex-1"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <Label className="font-medium">Дом</Label>
                        <div className="space-y-2">
                          {['gas', 'brick', 'mono'].map((material, idx) => (
                            <div key={material} className="flex items-center gap-2">
                              <Label className="w-16 capitalize">{material === 'gas' ? 'Газобетон' : material === 'brick' ? 'Кирпич' : 'Монолит'}:</Label>
                              <Input
                                type="number"
                                step="0.1"
                                value={config.alpha_sht_from_cable?.premium?.house?.[material as keyof typeof config.alpha_sht_from_cable.premium.house] || [0.8, 1.2, 1.3][idx]}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  setConfig(prev => prev ? {
                                    ...prev,
                                    alpha_sht_from_cable: {
                                      ...prev.alpha_sht_from_cable,
                                      premium: {
                                        ...prev.alpha_sht_from_cable?.premium,
                                        house: {
                                          ...prev.alpha_sht_from_cable?.premium?.house,
                                          [material]: value
                                        }
                                      }
                                    }
                                  } : null);
                                  setIsDirty(true);
                                }}
                                className="flex-1"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Smart WB */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">Smart WB</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-3">
                        <Label className="font-medium">Квартира</Label>
                        <div className="space-y-2">
                          {['gas', 'brick', 'mono'].map((material, idx) => (
                            <div key={material} className="flex items-center gap-2">
                              <Label className="w-16 capitalize">{material === 'gas' ? 'Газобетон' : material === 'brick' ? 'Кирпич' : 'Монолит'}:</Label>
                              <Input
                                type="number"
                                step="0.1"
                                value={config.alpha_sht_from_cable?.smart_wb?.apartment?.[material as keyof typeof config.alpha_sht_from_cable.smart_wb.apartment] || [0.8, 1.3, 1.4][idx]}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  setConfig(prev => prev ? {
                                    ...prev,
                                    alpha_sht_from_cable: {
                                      ...prev.alpha_sht_from_cable,
                                      smart_wb: {
                                        ...prev.alpha_sht_from_cable?.smart_wb,
                                        apartment: {
                                          ...prev.alpha_sht_from_cable?.smart_wb?.apartment,
                                          [material]: value
                                        }
                                      }
                                    }
                                  } : null);
                                  setIsDirty(true);
                                }}
                                className="flex-1"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <Label className="font-medium">Дом</Label>
                        <div className="space-y-2">
                          {['gas', 'brick', 'mono'].map((material, idx) => (
                            <div key={material} className="flex items-center gap-2">
                              <Label className="w-16 capitalize">{material === 'gas' ? 'Газобетон' : material === 'brick' ? 'Кирпич' : 'Монолит'}:</Label>
                              <Input
                                type="number"
                                step="0.1"
                                value={config.alpha_sht_from_cable?.smart_wb?.house?.[material as keyof typeof config.alpha_sht_from_cable.smart_wb.house] || [0.9, 1.4, 1.5][idx]}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  setConfig(prev => prev ? {
                                    ...prev,
                                    alpha_sht_from_cable: {
                                      ...prev.alpha_sht_from_cable,
                                      smart_wb: {
                                        ...prev.alpha_sht_from_cable?.smart_wb,
                                        house: {
                                          ...prev.alpha_sht_from_cable?.smart_wb?.house,
                                          [material]: value
                                        }
                                      }
                                    }
                                  } : null);
                                  setIsDirty(true);
                                }}
                                className="flex-1"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Коэффициенты штробы:</strong> показывают сколько метров штробы требуется на 1 метр кабеля.
                      Зависят от пакета услуг, типа объекта и материала стен.
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Цены */}
        <TabsContent value="prices" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Цены материалов и работ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Цена кабеля за метр (₽)</Label>
                  <Input
                    type="number"
                    value={config.price_cable_per_m}
                    onChange={(e) => updateConfig('price_cable_per_m', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label>Работы с кабелем за метр (₽)</Label>
                  <Input
                    type="number"
                    value={config.labor_cable_per_m}
                    onChange={(e) => updateConfig('labor_cable_per_m', parseInt(e.target.value))}
                  />
                </div>
              </div>
              
              <h4 className="font-semibold mt-6 mb-4">Цены штробления (₽/м)</h4>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(config.price_sht_per_m).map(([material, price]) => (
                  <div key={material}>
                    <Label>{material}</Label>
                    <Input
                      type="number"
                      value={price}
                      onChange={(e) => updateConfig(`price_sht_per_m.${material}`, parseInt(e.target.value))}
                    />
                  </div>
                ))}
              </div>
              
              <h4 className="font-semibold mt-6 mb-4">Цены сверления подрозетников (₽/шт)</h4>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(config.price_box_drill).map(([material, price]) => (
                  <div key={material}>
                    <Label>{material}</Label>
                    <Input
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
          <Card>
            <CardHeader>
              <CardTitle>Расходные материалы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Цена алмазного диска (₽)</Label>
                  <Input
                    type="number"
                    value={config.diamond_disc_price}
                    onChange={(e) => updateConfig('diamond_disc_price', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label>Диски для газобетона (фикс)</Label>
                  <Input
                    type="number"
                    value={config.discs_gas_fixed}
                    onChange={(e) => updateConfig('discs_gas_fixed', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label>Пары дисков для кирпича на 100м</Label>
                  <Input
                    type="number"
                    value={config.discs_brick_pairs_per_100m}
                    onChange={(e) => updateConfig('discs_brick_pairs_per_100m', parseInt(e.target.value))}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Цена коронки 68мм (₽)</Label>
                  <Input
                    type="number"
                    value={config.crown_68_price}
                    onChange={(e) => updateConfig('crown_68_price', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label>Лимит коронок для газобетона/кирпича</Label>
                  <Input
                    type="number"
                    value={config.crown_cap_for_gas_brick}
                    onChange={(e) => updateConfig('crown_cap_for_gas_brick', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label>Цена бура 6мм (₽)</Label>
                  <Input
                    type="number"
                    value={config.bur6_price}
                    onChange={(e) => updateConfig('bur6_price', parseInt(e.target.value))}
                  />
                </div>
              </div>
              
              <h4 className="font-semibold mt-6 mb-4">Отверстий на коронку</h4>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(config.holes_per_crown).map(([material, count]) => (
                  <div key={material}>
                    <Label>{material}</Label>
                    <Input
                      type="number"
                      value={count}
                      onChange={(e) => updateConfig(`holes_per_crown.${material}`, parseInt(e.target.value))}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Модули */}
        <TabsContent value="advanced" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Разрешенные модули щитов</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <Label>M_allowed (разделены запятыми)</Label>
                <Input
                  value={config.M_allowed.join(', ')}
                  onChange={(e) => {
                    const modules = e.target.value.split(',').map(m => parseInt(m.trim())).filter(m => !isNaN(m));
                    updateConfig('M_allowed', modules);
                  }}
                />
              </div>
              
              <h4 className="font-semibold mt-6 mb-4">Цены щитов по модулям (₽)</h4>
              <div className="grid grid-cols-4 gap-4 max-h-64 overflow-y-auto">
                {Object.entries(config.panel_price_by_M).map(([modules, price]) => (
                  <div key={modules}>
                    <Label>{modules} мод</Label>
                    <Input
                      type="number"
                      value={price}
                      onChange={(e) => updateConfig(`panel_price_by_M.${modules}`, parseInt(e.target.value))}
                    />
                  </div>
                ))}
              </div>
              
              <h4 className="font-semibold mt-6 mb-4">Цены ниш по материалам и модулям (₽)</h4>
              <p className="text-sm text-gray-600 mb-4">
                Стоимость вырезки ниши зависит от материала стен и количества модулей
              </p>
              
              {/* Газобетон */}
              <div className="mb-6">
                <h5 className="font-medium mb-3 text-gray-700">Газобетон (легче резать)</h5>
                <div className="grid grid-cols-4 gap-4 max-h-48 overflow-y-auto">
                  {nichePrices?.gas && Object.entries(nichePrices.gas).map(([modules, price]) => (
                    <div key={`gas-${modules}`}>
                      <Label>{modules} мод</Label>
                      <Input
                        type="number"
                        value={price}
                        onChange={(e) => {
                          if (nichePrices) {
                            setNichePrices({
                              ...nichePrices,
                              gas: { ...nichePrices.gas, [modules]: parseInt(e.target.value) || 0 }
                            });
                            setIsDirty(true);
                          }
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Кирпич */}
              <div className="mb-6">
                <h5 className="font-medium mb-3 text-red-700">Кирпич/Арболит (средняя сложность)</h5>
                <div className="grid grid-cols-4 gap-4 max-h-48 overflow-y-auto">
                  {nichePrices?.brick && Object.entries(nichePrices.brick).map(([modules, price]) => (
                    <div key={`brick-${modules}`}>
                      <Label>{modules} мод</Label>
                      <Input
                        type="number"
                        value={price}
                        onChange={(e) => {
                          if (nichePrices) {
                            setNichePrices({
                              ...nichePrices,
                              brick: { ...nichePrices.brick, [modules]: parseInt(e.target.value) || 0 }
                            });
                            setIsDirty(true);
                          }
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Монолит */}
              <div className="mb-6">
                <h5 className="font-medium mb-3 text-gray-900">Монолит (самое сложное)</h5>
                <div className="grid grid-cols-4 gap-4 max-h-48 overflow-y-auto">
                  {nichePrices?.mono && Object.entries(nichePrices.mono).map(([modules, price]) => (
                    <div key={`mono-${modules}`}>
                      <Label>{modules} мод</Label>
                      <Input
                        type="number"
                        value={price}
                        onChange={(e) => {
                          if (nichePrices) {
                            setNichePrices({
                              ...nichePrices,
                              mono: { ...nichePrices.mono, [modules]: parseInt(e.target.value) || 0 }
                            });
                            setIsDirty(true);
                          }
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2 text-blue-800">💡 Ценообразование по материалам</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• <strong>Газобетон</strong> - легче всего резать, самые низкие цены</li>
                  <li>• <strong>Кирпич</strong> - средняя сложность, базовые цены</li>
                  <li>• <strong>Монолит</strong> - самый сложный материал, высокие цены</li>
                  <li>• Цены автоматически применяются в зависимости от выбранного материала стен</li>
                </ul>
                <div className="mt-3 p-3 bg-yellow-50 rounded">
                  <p className="text-sm font-medium text-yellow-800">⚡ Принцип работы диапазонов:</p>
                  <p className="text-xs text-yellow-700 mt-1">
                    Цена определяется по диапазонам. Каждый порог покрывает диапазон от предыдущего порога + 1 до текущего.
                    <br/>• 1-12 модулей → цена за 12 модулей
                    <br/>• 13-24 модулей → цена за 24 модуля
                    <br/>• 25-36 модулей → цена за 36 модулей
                    <br/>• 37-48 модулей → цена за 48 модулей
                    <br/>• 49-72 модулей → цена за 72 модуля
                    <br/>• 73-96 модулей → цена за 96 модулей
                    <br/>• 97-120 модулей → цена за 120 модулей
                    <br/>• 121-144 модулей → цена за 144 модуля
                    <br/>• 145-160 модулей → цена за 160 модулей
                    <br/>• 161-180 модулей → цена за 180 модулей
                    <br/>• 181-200 модулей → цена за 200 модулей
                    <br/>• 201-215 модулей → цена за 215 модулей
                    <br/>• 216-240 модулей → цена за 240 модулей
                    <br/>• более 240 модулей → цена за 240 модулей
                    <br/><br/>Пример: щит на 30 модулей попадает в диапазон 25-36, поэтому будет использована цена за 36 модулей.
                    <br/>Эта логика применяется для всех материалов: газобетон, кирпич и монолит.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Настройки сборки щита */}
        <TabsContent value="assembly" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-5 h-5" />
                Сборка электрощита
              </CardTitle>
              <p className="text-sm text-gray-600">
                Настройка стоимости сборки щита в зависимости от количества модулей
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {config && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="assembly-rate">Ставка за модуль (₽)</Label>
                      <Input
                        id="assembly-rate"
                        type="number"
                        min="0"
                        step="1"
                        value={config.assembly_rate_per_module || 650}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0;
                          setConfig(prev => prev ? {
                            ...prev,
                            assembly_rate_per_module: Math.max(0, value)
                          } : null);
                          setIsDirty(true);
                        }}
                        className="w-full"
                      />
                      <p className="text-xs text-gray-500">
                        Стоимость сборки одного модуля щита
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="assembly-min">Минимальная стоимость (₽)</Label>
                      <Input
                        id="assembly-min"
                        type="number"
                        min="0"
                        step="1"
                        value={config.assembly_min_fee || 0}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0;
                          setConfig(prev => prev ? {
                            ...prev,
                            assembly_min_fee: Math.max(0, value)
                          } : null);
                          setIsDirty(true);
                        }}
                        className="w-full"
                      />
                      <p className="text-xs text-gray-500">
                        Минимальная стоимость сборки (0 = без минимума)
                      </p>
                    </div>
                  </div>

                  <Separator />

                  {/* Примеры расчёта */}
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-3 text-blue-800">Примеры расчёта сборки</h4>
                    <div className="space-y-2 text-sm">
                      {[36, 60, 96, 120].map(modules => {
                        const rate = config.assembly_rate_per_module || 650;
                        const minFee = config.assembly_min_fee || 0;
                        const cost = Math.max(modules * rate, minFee);
                        return (
                          <div key={modules} className="flex justify-between text-blue-700">
                            <span>{modules} модулей:</span>
                            <span className="font-medium">
                              {modules} × {rate} ₽ = {cost.toLocaleString('ru-RU')} ₽
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">💡 Как это работает</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• <strong>Ставка за модуль</strong> умножается на количество модулей в щите</li>
                      <li>• <strong>Минимальная стоимость</strong> гарантирует, что сборка не будет дешевле указанной суммы</li>
                      <li>• Количество модулей берётся из расчёта "Модули в электрощите" (с округлением)</li>
                      <li>• Стоимость сборки добавляется к общей сумме работ автоматически</li>
                    </ul>
                  </div>

                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2 text-orange-800">📋 Формула расчёта</h4>
                    <div className="text-sm text-orange-700 space-y-1">
                      <div><strong>Стоимость сборки</strong> = max(Модули × Ставка, Минимум)</div>
                      <div><strong>Общая сумма работ</strong> = Работы + Сборка щита</div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
