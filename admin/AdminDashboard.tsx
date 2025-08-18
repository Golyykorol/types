import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { getOrders, getAdminPortfolio, updateOrderStatus, Order, PortfolioProject } from "../../utils/api";
import PortfolioEditor from "./PortfolioEditor";
import { getSession, signOut } from "../../utils/auth";
import { toast } from "sonner";
import { 
  Users, 
  FileText, 
  Calendar, 
  TrendingUp, 
  Phone, 
  Mail, 
  LogOut,
  Clock,
  CheckCircle,
  X,
  AlertCircle
} from "lucide-react";

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const session = await getSession();
      if (!session?.access_token) {
        toast.error('Сессия истекла');
        onLogout();
        return;
      }

      setAccessToken(session.access_token);

      const [ordersData, portfolioData] = await Promise.all([
        getOrders(session.access_token),
        getAdminPortfolio(session.access_token)
      ]);

      setOrders(ordersData);
      setPortfolio(portfolioData);
    } catch (error) {
      console.error('Error loading admin data:', error);
      toast.error('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Выход выполнен');
      onLogout();
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Ошибка выхода');
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
    try {
      const updatedOrder = await updateOrderStatus(orderId, newStatus, accessToken);
      setOrders(prev => prev.map(order => 
        order.id === orderId ? updatedOrder : order
      ));
      toast.success('Статус заявки обновлен');
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Ошибка обновления статуса');
    }
  };

  const getStatusBadge = (status: Order['status']) => {
    const statusConfig = {
      'new': { variant: 'default' as const, label: 'Новая', icon: AlertCircle },
      'in-progress': { variant: 'secondary' as const, label: 'В работе', icon: Clock },
      'completed': { variant: 'default' as const, label: 'Завершена', icon: CheckCircle },
      'cancelled': { variant: 'destructive' as const, label: 'Отменена', icon: X }
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center space-x-1">
        <Icon className="w-3 h-3" />
        <span>{config.label}</span>
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Загрузка панели управления...</p>
        </div>
      </div>
    );
  }

  // Статистика
  const stats = {
    totalOrders: orders.length,
    newOrders: orders.filter(o => o.status === 'new').length,
    inProgressOrders: orders.filter(o => o.status === 'in-progress').length,
    completedOrders: orders.filter(o => o.status === 'completed').length,
    totalProjects: portfolio.length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">Э</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">Админ-панель</h1>
                <p className="text-sm text-gray-600">ЭлектроМонтаж СПб</p>
              </div>
            </div>
            
            <Button onClick={handleLogout} variant="ghost">
              <LogOut className="w-4 h-4 mr-2" />
              Выйти
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Всего заявок</p>
                  <p className="text-2xl font-bold">{stats.totalOrders}</p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Новые</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.newOrders}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">В работе</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.inProgressOrders}</p>
                </div>
                <Clock className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Завершено</p>
                  <p className="text-2xl font-bold text-green-600">{stats.completedOrders}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Проекты</p>
                  <p className="text-2xl font-bold">{stats.totalProjects}</p>
                </div>
                <FileText className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Основной контент */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList>
            <TabsTrigger value="orders">Заявки ({stats.totalOrders})</TabsTrigger>
            <TabsTrigger value="portfolio">Портфолио ({stats.totalProjects})</TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>Управление заявками</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Card key={order.id} className="p-4">
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4 mb-2">
                            <h3 className="font-semibold text-lg">{order.name}</h3>
                            {getStatusBadge(order.status)}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                              <Phone className="w-4 h-4" />
                              <span>{order.phone}</span>
                            </div>
                            {order.email && (
                              <div className="flex items-center space-x-2">
                                <Mail className="w-4 h-4" />
                                <span>{order.email}</span>
                              </div>
                            )}
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(order.createdAt)}</span>
                            </div>
                            {(order.serviceType || order.workType) && (
                              <div>
                                <strong>Услуга:</strong> {order.serviceType || order.workType}
                              </div>
                            )}
                            {order.propertyType && (
                              <div>
                                <strong>Тип объекта:</strong> {order.propertyType}
                              </div>
                            )}
                            {order.area && (
                              <div>
                                <strong>Площадь:</strong> {order.area} м²
                              </div>
                            )}
                            {order.budget && (
                              <div>
                                <strong>Бюджет:</strong> {order.budget}
                              </div>
                            )}
                            {order.address && (
                              <div>
                                <strong>Адрес:</strong> {order.address}
                              </div>
                            )}
                            {order.preferredTime && (
                              <div>
                                <strong>Время звонка:</strong> {order.preferredTime}
                              </div>
                            )}
                          </div>

                          {order.calculatedPrice && (
                            <div className="mt-2">
                              <Badge variant="outline">
                                Расчет: {order.calculatedPrice}₽
                              </Badge>
                            </div>
                          )}

                          {(order.message || order.description) && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                              <p className="text-sm">{order.message || order.description}</p>
                            </div>
                          )}
                          
                          {order.source && (
                            <div className="mt-2">
                              <Badge variant="secondary">
                                Источник: {order.source === 'website_form' ? 'Форма сайта' : order.source}
                              </Badge>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant={order.status === 'new' ? 'default' : 'outline'}
                            onClick={() => handleStatusChange(order.id, 'new')}
                          >
                            Новая
                          </Button>
                          <Button
                            size="sm"
                            variant={order.status === 'in-progress' ? 'default' : 'outline'}
                            onClick={() => handleStatusChange(order.id, 'in-progress')}
                          >
                            В работе
                          </Button>
                          <Button
                            size="sm"
                            variant={order.status === 'completed' ? 'default' : 'outline'}
                            onClick={() => handleStatusChange(order.id, 'completed')}
                          >
                            Завершена
                          </Button>
                          <Button
                            size="sm"
                            variant={order.status === 'cancelled' ? 'destructive' : 'outline'}
                            onClick={() => handleStatusChange(order.id, 'cancelled')}
                          >
                            Отменена
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}

                  {orders.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Заявок пока нет</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="portfolio">
            <PortfolioEditor 
              projects={portfolio}
              accessToken={accessToken}
              onProjectsChange={setPortfolio}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}