import React, { useState, useEffect } from 'react';
import { X, Users, FileText, Image, Trash2, Eye, Settings, Calculator, Trash } from 'lucide-react';
import { toast } from 'sonner';

// Установка Sonner Toast
import { Toaster } from 'sonner';

import PortfolioEditor from './PortfolioEditor';
import NewCalculatorConfigAdmin from './NewCalculatorConfigAdmin';
import { getOrders } from '../../utils/api';
import { deleteOrder, deleteAllOrders } from '../../utils/orderAPI';

interface AdminPanelProps {
  onClose: () => void;
}

interface RequestData {
  id: string;
  name: string;
  phone: string;
  email: string;
  serviceType: string;
  message: string;
  timestamp: string;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState('requests');
  const [requests, setRequests] = useState<RequestData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const orders = await getOrders();
      
      // Преобразуем данные из API в формат RequestData
      const requestsData: RequestData[] = orders.map(order => ({
        id: order.id,
        name: order.name,
        phone: order.phone,
        email: order.email || '',
        serviceType: order.service,
        message: order.message || '',
        timestamp: order.timestamp
      }));
      
      setRequests(requestsData);
    } catch (error) {
      console.error('Ошибка загрузки заявок:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleDeleteRequest = async (id: string) => {
    if (confirm('Вы уверены, что хотите удалить эту заявку?')) {
      try {
        const result = await deleteOrder(id);
        if (result.success) {
          // Проверяем наличие ID и удаляем
      console.log('Удаление заявки с ID:', id);
      setRequests(prev => prev.filter(req => req.id !== id));
          toast.success('Заявка удалена');
        } else {
          toast.error('Ошибка при удалении заявки');
          console.error('Ошибка при удалении заявки:', result.error);
        }
      } catch (error) {
        toast.error('Ошибка при удалении заявки');
        console.error('Ошибка при удалении заявки:', error);
      }
    }
  };

  const handleDeleteAllRequests = async () => {
    if (confirm('Вы уверены, что хотите удалить ВСЕ заявки? Это действие нельзя отменить.')) {
      try {
        const result = await deleteAllOrders();
        if (result.success) {
          setRequests([]);
          toast.success('Все заявки удалены');
        } else {
          toast.error('Ошибка при удалении заявок');
          console.error('Ошибка при удалении всех заявок:', result.error);
        }
      } catch (error) {
        toast.error('Ошибка при удалении заявок');
        console.error('Ошибка при удалении всех заявок:', error);
      }
    }
  };

  const tabs = [
    { id: 'requests', label: 'Заявки', icon: FileText },
    { id: 'portfolio', label: 'Портфолио', icon: Image },
    { id: 'calculator', label: 'Калькулятор', icon: Calculator },
    { id: 'analytics', label: 'Аналитика', icon: Users }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Toaster richColors position="top-right" />
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Админ панель SPB ELECTRO</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="flex">
          {/* Sidebar */}
          <div className="w-64 border-r border-gray-200 bg-gray-50">
            <nav className="p-4 space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
            {activeTab === 'requests' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold">Заявки клиентов</h4>
                  {requests.length > 0 && (
                    <button
                      onClick={handleDeleteAllRequests}
                      className="flex items-center px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
                      title="Удалить все заявки"
                    >
                      <Trash className="h-4 w-4 mr-2" />
                      <span>Удалить все</span>
                    </button>
                  )}
                </div>
                {loading ? (
                  <div className="text-center py-8">
                    <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="mt-2 text-gray-600">Загрузка заявок...</p>
                  </div>
                ) : requests.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    Заявок пока нет
                  </div>
                ) : (
                  <div className="space-y-4">
                    {requests.map((request) => (
                      <div key={request.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h5 className="font-semibold text-gray-900">{request.name}</h5>
                            <p className="text-sm text-gray-600">{request.serviceType}</p>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleDeleteRequest(request.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Удалить"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p><strong>Телефон:</strong> {request.phone}</p>
                            <p><strong>Email:</strong> {request.email || 'Не указан'}</p>
                          </div>
                          <div>
                            <p><strong>Дата:</strong> {new Date(request.timestamp).toLocaleString('ru-RU')}</p>
                            {request.message && (
                              <>
                                <p><strong>Сообщение:</strong></p>
                                {request.message.startsWith('{') ? (
                                  <div className="mt-2 p-3 bg-gray-100 rounded-lg overflow-auto max-h-60">
                                    <details>
                                      <summary className="cursor-pointer text-blue-600 hover:text-blue-800">Данные калькулятора</summary>
                                      <div className="mt-2 text-xs">
                                        {(() => {
                                          try {
                                            const data = JSON.parse(request.message);
                                            if (data.formData && data.results) {
                                              return (
                                                <div>
                                                  <div className="mb-2">
                                                    <p className="font-semibold">Параметры:</p>
                                                    <ul className="list-disc pl-5">
                                                      <li>Объект: {data.formData.objectType === 'house' ? 'Дом' : 'Квартира'}</li>
                                                      <li>Площадь: {data.formData.area} м²</li>
                                                      <li>Пакет: {data.formData.installClass}</li>
                                                      <li>Материал стен: {data.formData.wallMaterial}</li>
                                                    </ul>
                                                  </div>
                                                  <div className="mt-2">
                                                    <p className="font-semibold">Результаты:</p>
                                                    <ul className="list-disc pl-5">
                                                      <li>Итого: {data.results.grandTotal.toLocaleString()} ₽</li>
                                                      <li>Работы: {data.results.totalWork.toLocaleString()} ₽</li>
                                                      <li>Материалы: {data.results.totalMaterials.toLocaleString()} ₽</li>
                                                      <li>Кабель: {data.results.cableLength} м</li>
                                                      <li>Штроба: {data.results.chaseLength} м</li>
                                                    </ul>
                                                  </div>
                                                </div>
                                              );
                                            }
                                            return <pre className="whitespace-pre-wrap">{JSON.stringify(data, null, 2)}</pre>;
                                          } catch (e) {
                                            return <p>{request.message}</p>;
                                          }
                                        })()}
                                      </div>
                                    </details>
                                  </div>
                                ) : (
                                  <p>{request.message}</p>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'portfolio' && (
              <PortfolioEditor />
            )}

            {activeTab === 'calculator' && (
              <NewCalculatorConfigAdmin />
            )}

            {activeTab === 'analytics' && (
              <div>
                <h4 className="text-lg font-semibold mb-4">Аналитика</h4>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                    <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-900">{requests.length}</div>
                    <div className="text-sm text-blue-700">Всего заявок</div>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                    <FileText className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-900">0</div>
                    <div className="text-sm text-green-700">Новых сегодня</div>
                  </div>
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 text-center">
                    <Eye className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-orange-900">-</div>
                    <div className="text-sm text-orange-700">Просмотры сайта</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}