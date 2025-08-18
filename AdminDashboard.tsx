import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Users, FileText, Settings, TrendingUp, Clock, CheckCircle, AlertCircle, DollarSign, LogOut, X, RefreshCcw, Wifi, WifiOff, Wrench, Image, HelpCircle, Calculator, Trash, Trash2 } from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteSettings';

import PortfolioEditor from './admin/PortfolioEditor';
import FAQAdmin from './admin/FAQAdmin';
import NewCalculatorConfigAdmin from './admin/NewCalculatorConfigAdmin';
import SupabaseDiagnostics from './SupabaseDiagnostics';
import { useAuth } from '../context/AuthContext';
import { getOrders, updateOrderStatus, getApiEnvironment, checkApiHealth } from '../utils/api';
import { deleteOrder, deleteAllOrders } from '../utils/orderAPI';
import { safeCallPublicEdgeFunction } from '../config/edge';

interface Request {
  id: string;
  name: string;
  phone: string;
  email?: string;
  service: string;
  message?: string;
  timestamp: string;
  status: string;
  updatedAt?: string;
}

interface DashboardStats {
  totalRequests: number;
  todayRequests: number;
  weekRequests: number;
  monthRequests: number;
  newRequests: number;
}

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ isOpen, onClose, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'requests' | 'portfolio' | 'faq' | 'calculator' | 'settings' | 'diagnostics'>('dashboard');
  const [requests, setRequests] = useState<Request[]>([]);

  const [stats, setStats] = useState<DashboardStats>({
    totalRequests: 0,
    todayRequests: 0,
    weekRequests: 0,
    monthRequests: 0,
    newRequests: 0
  });
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [selectedRequestDetails, setSelectedRequestDetails] = useState<any | null>(null);
  const [apiConnected, setApiConnected] = useState<boolean | null>(null);
  const [connectionTesting, setConnectionTesting] = useState(false);

  // ИСПРАВЛЕНО: useAuth вызывается на верхнем уровне компонента
  const { user, signOut } = useAuth();
  const site = useSiteSettings();

  // Получение токена для API запросов
  const getAuthToken = async (): Promise<string | null> => {
    try {
      const { getSupabaseClient } = await import('../utils/supabase/client');
      const supabase = getSupabaseClient();
      
      if (!supabase) return null;
      
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error || !session?.access_token) {
        console.error('Error getting auth token:', error);
        return null;
      }
      
      return session.access_token;
    } catch (error) {
      console.error('Error in getAuthToken:', error);
      return null;
    }
  };

  // API запрос с аутентификацией - ОБНОВЛЕН
  const makeApiRequest = async (endpoint: string, options: RequestInit = {}): Promise<any> => {
    const token = await getAuthToken();
    
    if (!token) {
      throw new Error('Нет токена аутентификации');
    }

    // Centralized call through Edge helper
    const result = await safeCallPublicEdgeFunction(endpoint, {
      method: options.method || 'GET',
      body: options.body ? options.body : JSON.stringify(options.body ? JSON.parse(options.body as string) : {}),
      headers: {
        'Authorization': `Bearer ${token}`,
        'X-Supabase-Auth': 'true',
        ...options.headers
      }
    });

    if (!result.success) {
      throw new Error(result.error || 'API error');
    }

    return result.data;
  };

  // Тестирование подключения к API через улучшенную утилиту
  const testConnection = async () => {
    setConnectionTesting(true);
    
    try {
      console.log('🔧 Testing API connection...');
      
      // Используем улучшенную функцию проверки здоровья
      const isHealthy = await checkApiHealth();
      
      if (isHealthy) {
        console.log('✅ API connection successful');
        setApiConnected(true);
      } else {
        console.warn('⚠️ API connection failed or offline mode');
        setApiConnected(false);
        
        // Проверяем среду выполнения
        const env = getApiEnvironment();
        if (env.isOfflineMode) {
          console.log('🔧 Working in offline mode');
        }
      }
    } catch (error) {
      console.error('❌ API connection error:', error);
      setApiConnected(false);
    } finally {
      setConnectionTesting(false);
    }
  };

  // Генерация пустых данных для offline режима
  const generateMockData = () => {
    const mockRequests: Request[] = [];

    const mockStats: DashboardStats = {
      totalRequests: 0,
      todayRequests: 0,
      weekRequests: 0,
      monthRequests: 0,
      newRequests: 0
    };

    setRequests(mockRequests);
    setStats(mockStats);
    setLoading(false);
    
    console.log('🔧 Mock data loaded for offline mode');
  };

  // Загрузка данных дашборда через улучшенную API утилиту
  const loadDashboardData = async () => {
    if (activeTab !== 'dashboard' && activeTab !== 'requests') {
      return;
    }

    setLoading(true);

    try {
      console.log('📊 Loading dashboard data...');
      
      // Используем новую функцию getOrders, которая автоматически выберет лучший источник
      const requestsData = await getOrders();
      
      if (requestsData && requestsData.length > 0) {
        setRequests(requestsData);
        
        // Вычисляем статистику из полученных заявок
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const calculatedStats: DashboardStats = {
          totalRequests: requestsData.length,
          todayRequests: requestsData.filter(r => new Date(r.timestamp) >= today).length,
          weekRequests: requestsData.filter(r => new Date(r.timestamp) >= thisWeek).length,
          monthRequests: requestsData.filter(r => new Date(r.timestamp) >= thisMonth).length,
          newRequests: requestsData.filter(r => r.status === 'new').length
        };
        
        setStats(calculatedStats);
        console.log('✅ Dashboard data loaded successfully:', calculatedStats);
      } else {
        console.log('📊 No orders found, using mock data...');
        generateMockData();
      }
    } catch (error) {
      console.error('❌ Error loading dashboard data:', error);
      toast.error('Ошибка загрузки данных: ' + error.message);
      generateMockData();
    } finally {
      setLoading(false);
    }
  };

  // Загрузка данных при открытии или смене вкладки
  useEffect(() => {
    if (isOpen) {
      testConnection();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && apiConnected !== null) {
      loadDashboardData();
    }
  }, [isOpen, activeTab, apiConnected]);

  // Обновление статуса заявки через улучшенную API утилиту
  const updateRequestStatus = async (requestId: string, status: string) => {
    try {
      console.log('📝 Updating request status:', requestId, status);
      
      // Используем новую функцию updateOrderStatus из utils/api.tsx
      const result = await updateOrderStatus(requestId, status as any);
      
      if (result.success) {
        // Обновляем локальное состояние
        const updatedRequests = requests.map(req => 
          req.id === requestId ? { ...req, status, updatedAt: new Date().toISOString() } : req
        );
        
        setRequests(updatedRequests);
        setSelectedRequest(null);
        
        // Обновляем статистику
        const newRequests = updatedRequests.filter(r => r.status === 'new').length;
        setStats(prev => ({ ...prev, newRequests }));
        
        toast.success('Статус заявки обновлен');
        console.log('✅ Request status updated successfully');
      } else {
        throw new Error(result.error || 'Неизвестная ошибка обновления');
      }
      
    } catch (error) {
      console.error('❌ Error updating request status:', error);
      toast.error('Ошибка обновления статуса: ' + error.message);
    }
  };
  
  // Удаление заявки
  const handleDeleteRequest = async (id: string) => {
    if (confirm('Вы уверены, что хотите удалить эту заявку?')) {
      try {
        const result = await deleteOrder(id);
        if (result.success) {
          // Обновляем список заявок
          setRequests(prev => prev.filter(req => req.id !== id));
          
          // Если удаляемая заявка была выбрана, сбрасываем выбор
          if (selectedRequest?.id === id) {
            setSelectedRequest(null);
          }
          
          // Обновляем статистику
          setStats(prev => ({
            ...prev,
            totalRequests: prev.totalRequests - 1,
            newRequests: prev.newRequests - (requests.find(r => r.id === id)?.status === 'new' ? 1 : 0)
          }));
          
          toast.success('Заявка успешно удалена');
        } else {
          toast.error('Ошибка при удалении заявки');
          console.error('❌ Ошибка при удалении заявки:', result.error);
        }
      } catch (error) {
        toast.error('Ошибка при удалении заявки');
        console.error('❌ Ошибка при удалении заявки:', error);
      }
    }
  };
  
  // Удаление всех заявок
  const handleDeleteAllRequests = async () => {
    if (confirm('Вы уверены, что хотите удалить ВСЕ заявки? Это действие нельзя отменить.')) {
      try {
        const result = await deleteAllOrders();
        if (result.success) {
          setRequests([]);
          setSelectedRequest(null);
          setStats(prev => ({
            ...prev,
            totalRequests: 0,
            newRequests: 0
          }));
          toast.success('Все заявки успешно удалены');
        } else {
          toast.error('Ошибка при удалении заявок');
          console.error('❌ Ошибка при удалении всех заявок:', result.error);
        }
      } catch (error) {
        toast.error('Ошибка при удалении заявок');
        console.error('❌ Ошибка при удалении всех заявок:', error);
      }
    }
  };

  // Получение деталей заявки
  const getRequestDetails = (requestId: string) => {
    const request = requests.find(r => r.id === requestId);
    if (request) {
      setSelectedRequest(request);
      try {
        // Пытаемся распарсить message как JSON (как мы отправляли из калькулятора)
        let details: any = null;
        if (request.message) {
          try { details = JSON.parse(request.message); } catch {}
        }
        setSelectedRequestDetails(details || null);
      } catch {
        setSelectedRequestDetails(null);
      }
    }
  };

  // ИСПРАВЛЕНО: handleLogout теперь использует signOut из useAuth напрямую
  const handleLogout = async () => {
    try {
      await signOut();
      onLogout();
      onClose();
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Ошибка при выходе');
    }
  };

  // Вспомогательные функции
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'new': return 'Новая';
      case 'in_progress': return 'В работе';
      case 'completed': return 'Завершена';
      case 'cancelled': return 'Отменена';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('ru-RU');
    } catch (error) {
      return dateString;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="bg-white rounded-2xl w-full h-full overflow-hidden shadow-2xl">
      <div className="flex flex-col h-full">
        {/* Заголовок */}
        <div className="flex items-center justify-between p-6 border-b bg-gray-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">SPB ELECTRO - Админ панель</h2>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-sm text-gray-600">
                {user?.email} • {user?.role === 'admin' ? 'Администратор' : 'Менеджер'}
              </p>
              
              {/* Индикатор подключения */}
              <div className="flex items-center gap-2">
                {connectionTesting ? (
                  <div className="flex items-center text-yellow-600">
                    <RefreshCcw className="w-4 h-4 animate-spin mr-1" />
                    <span className="text-xs">Проверка...</span>
                  </div>
                ) : apiConnected === true ? (
                  <div className="flex items-center text-green-600">
                    <Wifi className="w-4 h-4 mr-1" />
                    <span className="text-xs">Online</span>
                  </div>
                ) : apiConnected === false ? (
                  <div className="flex items-center text-orange-600">
                    <WifiOff className="w-4 h-4 mr-1" />
                    <span className="text-xs">Offline</span>
                  </div>
                ) : (
                  <div className="flex items-center text-gray-500">
                    <Clock className="w-4 h-4 mr-1" />
                    <span className="text-xs">Подключение...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={testConnection}
              disabled={connectionTesting}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium disabled:opacity-50"
              title="Проверить подключение"
            >
              <RefreshCcw className={`w-4 h-4 ${connectionTesting ? 'animate-spin' : ''}`} />
              {connectionTesting ? 'Проверка...' : 'Обновить'}
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium"
            >
              <LogOut className="w-4 h-4" />
              Выйти
            </button>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-2"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Предупреждение о offline режиме */}
        {apiConnected === false && (
          <div className="bg-orange-50 border-b border-orange-200 p-3">
            <div className="flex items-center">
              <WifiOff className="w-5 h-5 text-orange-600 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-orange-800">Работа в offline режиме</h4>
                <p className="text-sm text-orange-700">
                  Подключение к серверу недоступно. Отображаются демонстрационные данные.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          {/* Боковая панель */}
          <div className="w-64 bg-gray-50 border-r overflow-y-auto">
            <nav className="p-4">
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md w-full transition-colors ${
                    activeTab === 'dashboard'
                      ? 'bg-green-100 text-green-900'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <TrendingUp className="mr-3 h-5 w-5" />
                  Дашборд
                </button>
                <button
                  onClick={() => setActiveTab('requests')}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md w-full transition-colors ${
                    activeTab === 'requests'
                      ? 'bg-green-100 text-green-900'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <FileText className="mr-3 h-5 w-5" />
                  Заявки
                  {stats.newRequests > 0 && (
                    <span className="ml-auto bg-red-100 text-red-600 py-0.5 px-2 rounded-full text-xs">
                      {stats.newRequests}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('portfolio')}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md w-full transition-colors ${
                    activeTab === 'portfolio'
                      ? 'bg-green-100 text-green-900'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Image className="mr-3 h-5 w-5" />
                  Портфолио
                </button>

                <button
                  onClick={() => setActiveTab('faq')}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md w-full transition-colors ${
                    activeTab === 'faq'
                      ? 'bg-green-100 text-green-900'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <HelpCircle className="mr-3 h-5 w-5" />
                  FAQ
                </button>
                
                <button
                  onClick={() => setActiveTab('calculator')}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md w-full transition-colors ${
                    activeTab === 'calculator'
                      ? 'bg-green-100 text-green-900'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Calculator className="mr-3 h-5 w-5" />
                  Калькулятор
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md w-full transition-colors ${
                    activeTab === 'settings'
                      ? 'bg-green-100 text-green-900'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Settings className="mr-3 h-5 w-5" />
                  Настройки
                </button>
                <button
                  onClick={() => setActiveTab('diagnostics')}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md w-full transition-colors ${
                    activeTab === 'diagnostics'
                      ? 'bg-green-100 text-green-900'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Wrench className="mr-3 h-5 w-5" />
                  Диагностика
                  {apiConnected === false && (
                    <span className="ml-auto bg-red-100 text-red-600 py-0.5 px-2 rounded-full text-xs">
                      !
                    </span>
                  )}
                </button>
              </div>
            </nav>
          </div>

          {/* Основной контент */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Дашборд */}
            {activeTab === 'dashboard' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Обзор</h2>
                
                {/* Статистика */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
                  <div className="bg-white overflow-hidden shadow rounded-lg border">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <Users className="h-6 w-6 text-gray-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Всего заявок</dt>
                            <dd className="text-lg font-medium text-gray-900">{stats.totalRequests}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg border">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <Clock className="h-6 w-6 text-blue-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Сегодня</dt>
                            <dd className="text-lg font-medium text-gray-900">{stats.todayRequests}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg border">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <TrendingUp className="h-6 w-6 text-green-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">За неделю</dt>
                            <dd className="text-lg font-medium text-gray-900">{stats.weekRequests}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg border">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <FileText className="h-6 w-6 text-purple-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">За месяц</dt>
                            <dd className="text-lg font-medium text-gray-900">{stats.monthRequests}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg border">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <AlertCircle className="h-6 w-6 text-red-400" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Новые</dt>
                            <dd className="text-lg font-medium text-gray-900">{stats.newRequests}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Последние заявки */}
                <div className="bg-white shadow rounded-lg border">
                  <div className="px-4 py-5 sm:p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Последние заявки
                      </h3>
                      <button
                        onClick={handleDeleteAllRequests}
                        className="flex items-center px-3 py-1 bg-red-50 border border-red-300 rounded-md shadow-sm text-xs font-medium text-red-700 hover:bg-red-100"
                      >
                        <Trash className="h-3 w-3 mr-1" />
                        Удалить все
                      </button>
                    </div>
                    {loading ? (
                      <div className="text-center py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
                      </div>
                    ) : (
                      <div className="overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Клиент
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Услуга
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Дата
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Статус
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {requests.slice(0, 10).map((request) => (
                              <tr key={request.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => getRequestDetails(request.id)}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">{request.name}</div>
                                  <div className="text-sm text-gray-500">{request.phone}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {request.service}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {formatDate(request.timestamp)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                                    {getStatusText(request.status)}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Заявки */}
            {activeTab === 'requests' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Все заявки</h2>
                  <button
                    onClick={handleDeleteAllRequests}
                    className="flex items-center px-4 py-2 bg-red-50 border border-red-300 rounded-md shadow-sm text-sm font-medium text-red-700 hover:bg-red-100"
                  >
                    <Trash className="h-4 w-4 mr-2" />
                    Удалить все заявки
                  </button>
                </div>
                
                <div className="bg-white shadow rounded-lg border">
                  <div className="px-4 py-5 sm:p-6">
                    {loading ? (
                      <div className="text-center py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
                      </div>
                    ) : (
                      <div className="overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Клиент
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Контакты
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Услуга
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Дата
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Статус
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Действия
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {requests.map((request) => (
                              <tr key={request.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">{request.name}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-900">{request.phone}</div>
                                  {request.email && (
                                    <div className="text-sm text-gray-500">{request.email}</div>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {request.service}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {formatDate(request.timestamp)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                                    {getStatusText(request.status)}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => getRequestDetails(request.id)}
                                      className="text-indigo-600 hover:text-indigo-900"
                                    >
                                      Детали
                                    </button>
                                    <button
                                      onClick={() => handleDeleteRequest(request.id)}
                                      className="text-red-600 hover:text-red-900"
                                    >
                                      Удалить
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Портфолио */}
            {activeTab === 'portfolio' && (
              <PortfolioEditor />
            )}

            {/* FAQ */}
            {activeTab === 'faq' && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-900">Управление FAQ</h2>
                <div className="bg-white rounded-lg shadow p-6">
                  <FAQAdmin />
                </div>
              </div>
            )}

            {/* Калькулятор */}
            {activeTab === 'calculator' && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-900">Настройки калькулятора</h2>
                <div className="bg-white rounded-lg shadow p-6">
                  <NewCalculatorConfigAdmin />
                </div>
              </div>
            )}

            {/* Настройки */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">Настройки контактов</h2>
                <div className="bg-white shadow rounded-lg border p-6 max-w-lg">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget as HTMLFormElement;
                      const formData = new FormData(form);
                      const phone = String(formData.get('phone') || '').trim();
                      const email = String(formData.get('email') || '').trim();
                      try {
                        await site.save({ phone, email });
                        toast.success('Контакты обновлены');
                      } catch (err: any) {
                        toast.error('Не удалось сохранить: ' + (err?.message || 'Ошибка'));
                      }
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Телефон</label>
                      <input
                        name="phone"
                        defaultValue={site.settings.phone}
                        className="w-full border rounded-md px-3 py-2"
                        placeholder="+7 (999) 221-44-26"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        name="email"
                        type="email"
                        defaultValue={site.settings.email}
                        className="w-full border rounded-md px-3 py-2"
                        placeholder="info@spbelectro.ru"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                      Сохранить
                    </button>
                  </form>
                  <p className="text-xs text-gray-500 mt-3">Данные сохраняются в Supabase: system_settings.site_settings</p>
                </div>
              </div>
            )}

            {/* Диагностика */}
            {activeTab === 'diagnostics' && (
              <SupabaseDiagnostics />
            )}
          </div>
        </div>

        {/* Модальное окно деталей заявки */}
        {selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-3xl w-full m-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Детали заявки</h3>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Имя</label>
                  <p className="text-sm text-gray-900">{selectedRequest.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Телефон</label>
                  <p className="text-sm text-gray-900">{selectedRequest.phone}</p>
                </div>
                {selectedRequest.email && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p className="text-sm text-gray-900">{selectedRequest.email}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-500">Услуга</label>
                  <p className="text-sm text-gray-900">{selectedRequest.service}</p>
                </div>
                {selectedRequest.message && (
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-500">Сообщение</label>
                    <p className="text-sm text-gray-900 break-words">{selectedRequest.message}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-500">Дата</label>
                  <p className="text-sm text-gray-900">{formatDate(selectedRequest.timestamp)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Статус</label>
                  <select
                    value={selectedRequest.status}
                    onChange={(e) => updateRequestStatus(selectedRequest.id, e.target.value)}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    <option value="new">Новая</option>
                    <option value="in_progress">В работе</option>
                    <option value="completed">Завершена</option>
                    <option value="cancelled">Отменена</option>
                  </select>
                </div>
              </div>

              {selectedRequestDetails && (
                <div className="mt-6">
                  <h4 className="text-md font-semibold mb-3">Лид из калькулятора</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div className="space-y-1">
                      <div className="text-gray-500">Итого (PDF):</div>
                      <div className="font-medium">{selectedRequestDetails.results?.grandTotal?.toLocaleString('ru-RU')} ₽</div>
                      {selectedRequestDetails.formData?.objectType && (
                        <div>
                          <span className="text-gray-500">Тип объекта: </span>
                          <span className="font-medium">{selectedRequestDetails.formData.objectType}</span>
                        </div>
                      )}
                      {selectedRequestDetails.formData?.area && (
                        <div>
                          <span className="text-gray-500">Площадь: </span>
                          <span className="font-medium">{selectedRequestDetails.formData.area} м²</span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <div>
                        <span className="text-gray-500">Кабель: </span>
                        <span className="font-medium">{selectedRequestDetails.results?.cableLength} м</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Штроба: </span>
                        <span className="font-medium">{selectedRequestDetails.results?.chaseLength} м</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Розетки и выключатели: </span>
                        <span className="font-medium">{selectedRequestDetails.results?.socketsCount} шт</span>
                      </div>
                    </div>
                    {Array.isArray(selectedRequestDetails.results?.dynamicWorkItems) && selectedRequestDetails.results.dynamicWorkItems.length > 0 && (
                      <div className="md:col-span-2">
                        <div className="text-gray-500 mb-1">Выбранные работы:</div>
                        <div className="border rounded-lg overflow-hidden">
                          <table className="min-w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-3 py-2 text-left">Работа</th>
                                <th className="px-3 py-2 text-left">Кол-во</th>
                                <th className="px-3 py-2 text-left">Ед.</th>
                                <th className="px-3 py-2 text-left">Сумма</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedRequestDetails.results.dynamicWorkItems.map((w: any, idx: number) => (
                                <tr key={idx} className="border-t">
                                  <td className="px-3 py-2">{w.name}</td>
                                  <td className="px-3 py-2">{w.qty}</td>
                                  <td className="px-3 py-2">{w.unit || ''}</td>
                                  <td className="px-3 py-2">{Number(w.total || 0).toLocaleString('ru-RU')} ₽</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                >
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;