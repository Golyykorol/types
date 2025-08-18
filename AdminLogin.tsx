import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Loader2, Lock, User, AlertCircle, CheckCircle, Info, Shield } from 'lucide-react';

interface AdminLoginProps {
  onClose: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onClose }) => {
  const { signIn, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showHelp, setShowHelp] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      setError('Заполните все поля');
      return;
    }

    try {
      setError('');
      console.log('🔐 Attempting login for:', email);
      
      const result = await signIn(email.trim(), password);
      
      if (result.success) {
        console.log('🔐 Login successful, staying in admin panel');
        // НЕ вызываем onClose() - пусть AdminAccess сам решает что показывать
        // После успешного входа AuthContext обновит состояние user
        // и AdminAccess автоматически покажет AdminDashboard
      } else {
        // Обрабатываем ошибки от функции signIn
        setError(result.error || 'Ошибка входа в систему');
      }
    } catch (err: any) {
      console.error('🔐 Login error:', err);
      
      // Пользовательские сообщения об ошибках
      if (err.message?.includes('Invalid login credentials')) {
        setError('Неверный email или пароль');
      } else if (err.message?.includes('Email not confirmed')) {
        setError('Email не подтвержден. Проверьте почту.');
      } else if (err.message?.includes('Too many requests')) {
        setError('Слишком много попыток входа. Подождите несколько минут.');
      } else if (err.message?.includes('Недостаточно прав доступа')) {
        setError('У вас нет прав доступа к админ панели');
      } else if (err.message?.includes('Система аутентификации недоступна')) {
        setError('Сервер временно недоступен. Попробуйте позже.');
      } else {
        setError(err.message || 'Ошибка входа в систему');
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };



  return (
    <div className="p-8 w-full max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
          <Shield className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          SPB ELECTRO
        </h2>
        <p className="text-gray-600">
          Админ панель - Продакшен режим
        </p>
      </div>

      {/* Статус системы */}
      <Alert className="mb-4 border-green-200 bg-green-50">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          🌐 Система готова к работе
        </AlertDescription>
      </Alert>

      {/* Информация о системе */}
      <Alert className="mb-4 border-blue-200 bg-blue-50">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <div className="text-sm">
            Введите учетные данные администратора для входа в систему
          </div>
        </AlertDescription>
      </Alert>

      <form onSubmit={handleSubmit} onKeyDown={handleKeyPress} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-gray-700">
            Email администратора
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@spbelectro.ru"
              className="pl-10"
              disabled={loading}
              autoComplete="email"
              autoFocus
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium text-gray-700">
            Пароль
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              className="pl-10"
              disabled={loading}
              autoComplete="current-password"
            />
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          type="submit"
          className="w-full bg-green-600 hover:bg-green-700"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Вход в систему...
            </>
          ) : (
            'Войти в админ панель'
          )}
        </Button>
      </form>

      {/* Справка */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={() => setShowHelp(!showHelp)}
          className="flex items-center text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <Info className="w-4 h-4 mr-2" />
          {showHelp ? 'Скрыть справку' : 'Нужна помощь?'}
        </button>

        {showHelp && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
            <h4 className="font-medium mb-2">Доступ к админ панели:</h4>
            <ul className="space-y-1 text-xs">
              <li>• Ctrl + 5 кликов по логотипу "SPB ELECTRO"</li>
              <li>• Ctrl + Shift + A</li>
              <li>• Ctrl + Alt + A</li>
            </ul>
            <div className="mt-3 pt-2 border-t border-gray-200">
              <h5 className="font-medium mb-1">Настройка системы:</h5>
              <p className="text-xs">Администратор создается через Supabase Dashboard</p>
              <p className="text-xs">с установкой роли 'admin' в метаданных пользователя</p>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Доступ имеет только главный администратор.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-between items-center">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="text-gray-600"
        >
          Отмена
        </Button>
        
        <div className="text-xs text-gray-400 flex items-center">
          <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
          v2.0 Production Ready
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;