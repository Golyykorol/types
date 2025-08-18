import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/auth';

interface Notification {
  id: string;
  type: 'new_request' | 'status_update' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  requestId?: string;
}

interface AdminNotificationsProps {
  onNewNotification?: (notification: Notification) => void;
}

export default function AdminNotifications({ onNewNotification }: AdminNotificationsProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;

    // Симуляция уведомлений (в реальном проекте это будут WebSocket или SSE)
    const checkForNewNotifications = () => {
      // Здесь можно добавить реальную проверку новых заявок
      const now = new Date().toISOString();
      
      // Пример создания уведомления о новой заявке
      const newNotification: Notification = {
        id: `notif_${Date.now()}`,
        type: 'new_request',
        title: 'Новая заявка',
        message: 'Поступила новая заявка на электромонтаж',
        timestamp: now,
        read: false
      };

      // В реальном проекте здесь была бы логика проверки новых заявок
      // setNotifications(prev => [newNotification, ...prev.slice(0, 19)]);
      // setUnreadCount(prev => prev + 1);
      // onNewNotification?.(newNotification);
    };

    // Проверяем новые уведомления каждые 30 секунд
    const interval = setInterval(checkForNewNotifications, 30000);

    return () => clearInterval(interval);
  }, [isAuthenticated, onNewNotification]);

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
    setUnreadCount(0);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_request':
        return '📧';
      case 'status_update':
        return '🔄';
      case 'system':
        return '⚙️';
      default:
        return '📋';
    }
  };

  return (
    <div className="relative">
      {/* Индикатор непрочитанных уведомлений */}
      {unreadCount > 0 && (
        <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold z-10">
          {unreadCount > 99 ? '99+' : unreadCount}
        </div>
      )}

      {/* Список уведомлений */}
      <div className="bg-white rounded-lg shadow-lg border max-w-sm">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Уведомления</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-green-600 hover:text-green-800"
              >
                Прочитать все
              </button>
            )}
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <div className="text-4xl mb-2">🔔</div>
              <p className="text-sm">Уведомлений нет</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                  !notification.read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                }`}
                onClick={() => !notification.read && markAsRead(notification.id)}
              >
                <div className="flex items-start space-x-3">
                  <div className="text-lg">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <h4 className={`text-sm font-medium ${
                      !notification.read ? 'text-gray-900' : 'text-gray-700'
                    }`}>
                      {notification.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(notification.timestamp).toLocaleString('ru-RU')}
                    </p>
                  </div>
                  {!notification.read && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {notifications.length > 0 && (
          <div className="p-2 border-t border-gray-200">
            <button className="w-full text-center text-sm text-green-600 hover:text-green-800 py-2">
              Показать все уведомления
            </button>
          </div>
        )}
      </div>
    </div>
  );
}