import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

const AdminAccess: React.FC = () => {
  // ВСЕ ХУКИ НА ВЕРХНЕМ УРОВНЕ
  const { user, loading, signOut } = useAuth();
  
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showLoginHint, setShowLoginHint] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [isCtrlPressed, setIsCtrlPressed] = useState(false);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  // Отслеживание нажатия Ctrl - УПРОЩЕННО
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control') {
        setIsCtrlPressed(true);
      }
      
      // Альтернативные горячие клавиши
      if ((e.ctrlKey && e.shiftKey && e.key === 'A') || 
          (e.ctrlKey && e.altKey && e.key === 'A')) {
        e.preventDefault();
        setShowAdminPanel(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control') {
        setIsCtrlPressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', () => setIsCtrlPressed(false));

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', () => setIsCtrlPressed(false));
    };
  }, []);

  // Обработка кликов по логотипу - УПРОЩЕННО
  const handleLogoClick = (e: React.MouseEvent) => {
    if (!isCtrlPressed) return;

    e.preventDefault();
    e.stopPropagation();

    const now = Date.now();
    const timeDiff = now - lastClickTime;

    // Сброс счетчика если прошло больше 3 секунд
    if (timeDiff > 3000) {
      setClickCount(1);
    } else {
      setClickCount(prev => prev + 1);
    }

    setLastClickTime(now);

    // Показ подсказки после первого клика с Ctrl
    if (clickCount === 0) {
      setShowLoginHint(true);
      setTimeout(() => setShowLoginHint(false), 5000);
    }

    // Открытие админ панели после 5 кликов с Ctrl
    if (clickCount >= 4) {
      setShowAdminPanel(true);
      setClickCount(0);
      setShowLoginHint(false);
    }
  };

  // ✅ АВТОМАТИЧЕСКОЕ ЗАКРЫТИЕ ЛОГИНА ПОСЛЕ УСПЕШНОЙ АУТЕНТИФИКАЦИИ
  useEffect(() => {
    // Если пользователь авторизован и панель открыта, показываем dashboard
    if (user && showAdminPanel) {
      console.log('✅ User authenticated, showing admin dashboard');
    }
  }, [user, showAdminPanel]);

  // Таймаут для загрузки
  useEffect(() => {
    if (loading && showAdminPanel) {
      const timer = setTimeout(() => {
        console.warn('⏱️ Loading timeout in AdminAccess');
        setLoadingTimeout(true);
      }, 7000); // 7 секунд таймаут

      return () => clearTimeout(timer);
    } else {
      setLoadingTimeout(false);
    }
  }, [loading, showAdminPanel]);

  // ✅ ИСПРАВЛЕННАЯ ФУНКЦИЯ ЗАКРЫТИЯ ЛОГИНА
  const handleLoginSuccess = () => {
    console.log('🔐 Login successful, staying in admin panel');
    // НЕ закрываем панель, просто ждем когда user обновится
    // AdminAccess автоматически покажет dashboard когда user !== null
  };

  // Закрытие админ панели
  const handleCloseAdmin = () => {
    setShowAdminPanel(false);
    setClickCount(0);
    setShowLoginHint(false);
  };

  // Функция выхода - БЕЗ ВЫЗОВА useAuth ВНУТРИ
  const handleLogout = async () => {
    try {
      await signOut();
      // НЕ закрываем панель, покажем снова форму логина
      console.log('🔐 Logout successful, showing login form');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Компонент подсказки
  const AdminHint = () => {
    if (!showLoginHint) return null;

    const remainingClicks = 5 - clickCount;

    return (
      <div className="admin-hint-popup">
        <div className="text-sm font-medium text-white mb-2">
          🔐 Доступ к админ панели
        </div>
        <div className="text-xs text-gray-300 mb-3">
          Удерживайте Ctrl + {remainingClicks} {remainingClicks === 1 ? 'клик' : 'кликов'} по логотипу
        </div>
        <div className="admin-progress-dots">
          {[1, 2, 3, 4, 5].map((step) => (
            <div
              key={step}
              className={`admin-progress-dot ${
                step <= clickCount ? 'completed' : 
                step === clickCount + 1 ? 'current' : 'pending'
              }`}
            >
              {step <= clickCount && '✓'}
            </div>
          ))}
        </div>
        <div className="text-xs text-gray-400 mt-2">
          Альтернатива: Ctrl+Shift+A или Ctrl+Alt+A
        </div>
      </div>
    );
  };

  // Компонент индикатора статуса
  const StatusIndicator = () => {
    if (!user) return null;

    return (
      <div className="admin-control-panel">
        <div className="admin-user-info">
          <div className="admin-avatar">
            {user.email?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-medium text-sm">{user.email}</div>
            <div className="text-xs text-gray-500 capitalize">
              Главный администратор
            </div>
          </div>
        </div>
        <div className="admin-controls">
          <button
            onClick={() => setShowAdminPanel(true)}
            className="admin-btn"
            title="Открыть админ панель"
          >
            <span>⚙️</span>
            Панель
          </button>
        </div>
        <div className="admin-status">
          🌐 Продакшен режим
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Невидимый обработчик кликов по логотипу */}
      <div
        onClick={handleLogoClick}
        className={`admin-logo-clickable ${isCtrlPressed ? 'admin-ctrl-active' : ''}`}
        style={{
          position: 'fixed',
          top: '1rem',
          left: '1rem',
          width: '200px',
          height: '60px',
          zIndex: 9999,
          pointerEvents: isCtrlPressed ? 'auto' : 'none',
          background: isCtrlPressed ? 'rgba(34, 197, 94, 0.1)' : 'transparent',
          borderRadius: '8px',
          border: isCtrlPressed ? '2px dashed #22c55e' : 'none',
          transition: 'all 0.2s ease'
        }}
      >
        {isCtrlPressed && (
          <div className="admin-ctrl-indicator" />
        )}
      </div>

      {/* Подсказка для входа */}
      <AdminHint />

      {/* Индикатор статуса для аутентифицированных пользователей */}
      <StatusIndicator />

      {/* Админ панель */}
      {showAdminPanel && (
        <div className="modal-overlay" style={{ zIndex: 10000 }}>
          <div className="modal-content" style={{ maxWidth: '90vw', maxHeight: '90vh' }}>
            {user ? (
              // ✅ ПОЛЬЗОВАТЕЛЬ АВТОРИЗОВАН - ПОКАЗЫВАЕМ DASHBOARD
              <AdminDashboard 
                isOpen={showAdminPanel}
                onClose={handleCloseAdmin} 
                onLogout={handleLogout}
              />
            ) : loading && !loadingTimeout ? (
              // ✅ ПОКАЗЫВАЕМ ЗАГРУЗКУ С КНОПКОЙ ОТМЕНЫ
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Проверка доступа...
                  </h2>
                  <p className="text-gray-600 mb-4">
                    Подключение к системе аутентификации
                  </p>
                  <button
                    onClick={handleCloseAdmin}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            ) : (
              // ✅ ПОЛЬЗОВАТЕЛЬ НЕ АВТОРИЗОВАН - ПОКАЗЫВАЕМ ФОРМУ ЛОГИНА
              <AdminLogin onClose={handleLoginSuccess} />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminAccess;