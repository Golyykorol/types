import React, { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Mail } from 'lucide-react';
import { navigateToEncodedURL } from '../utils/urlEncoder';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
  errorId: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      errorId: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Генерируем уникальный ID ошибки для отслеживания
    const errorId = `SPB-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      hasError: true,
      error,
      errorId,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Логируем подробную информацию об ошибке
    console.group(`🚨 SPB ELECTRO - Критическая ошибка [${this.state.errorId}]`);
    console.error('Error:', error);
    console.error('Error Info:', errorInfo);
    console.error('Component Stack:', errorInfo.componentStack);
    console.error('Error Stack:', error.stack);
    console.groupEnd();
    
    this.setState({
      errorInfo,
    });
    
    // Отправляем в систему мониторинга (если настроена)
    this.reportError(error, errorInfo);
    
    // Показываем пользователю toast уведомление
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'exception', {
        description: error.toString(),
        fatal: false,
        error_id: this.state.errorId,
      });
    }
  }

  private reportError = async (error: Error, errorInfo: React.ErrorInfo) => {
    try {
      // Если доступны Edge Functions, отправляем отчет об ошибке
      const { areEdgeFunctionsAvailable, makeEdgeRequest } = await import('../config/edge');
      
      if (areEdgeFunctionsAvailable()) {
        await makeEdgeRequest('/error-report', {
          method: 'POST',
          body: JSON.stringify({
            errorId: this.state.errorId,
            message: error.message,
            stack: error.stack,
            componentStack: errorInfo.componentStack,
            userAgent: navigator.userAgent,
            url: window.location.href,
            timestamp: new Date().toISOString(),
          }),
        });
      }
    } catch (reportError) {
      console.warn('Не удалось отправить отчет об ошибке:', reportError);
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    navigateToEncodedURL('/');
  };

  private handleContactSupport = () => {
    const subject = encodeURIComponent(`Ошибка SPB ELECTRO [${this.state.errorId}]`);
    const body = encodeURIComponent(
      `Здравствуйте!\n\nПроизошла ошибка на сайте SPB ELECTRO.\n\n` +
      `ID ошибки: ${this.state.errorId}\n` +
      `Время: ${new Date().toLocaleString()}\n` +
      `Страница: ${window.location.href}\n` +
      `Браузер: ${navigator.userAgent}\n\n` +
      `Описание проблемы: ${this.state.error?.message || 'Неизвестная ошибка'}\n\n` +
      `Пожалуйста, помогите решить эту проблему.`
    );
    
    navigateToEncodedURL(`mailto:support@spb-electro.ru?subject=${subject}&body=${body}`);
  };

  render() {
    if (this.state.hasError) {
      // Если предоставлен кастомный fallback
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Стандартный экран ошибки SPB ELECTRO
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
            {/* Иконка ошибки */}
            <div className="w-16 h-16 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            
            {/* Заголовок */}
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Упс! Что-то пошло не так
            </h1>
            
            <p className="text-gray-600 mb-6">
              Произошла неожиданная ошибка. Наша команда уже уведомлена и работает над исправлением.
            </p>
            
            {/* Информация об ошибке для разработчиков */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                <h3 className="font-semibold text-sm text-gray-700 mb-2">
                  Информация для разработчика:
                </h3>
                <pre className="text-xs text-red-600 bg-white p-2 rounded border overflow-x-auto">
                  {this.state.error.message}
                </pre>
                <p className="text-xs text-gray-500 mt-2">
                  ID ошибки: {this.state.errorId}
                </p>
              </div>
            )}
            
            {/* Кнопки действий */}
            <div className="space-y-3">
              <button
                onClick={this.handleReload}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Перезагрузить страницу
              </button>
              
              <button
                onClick={this.handleGoHome}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                Вернуться на главную
              </button>
              
              <button
                onClick={this.handleContactSupport}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Сообщить о проблеме
              </button>
            </div>
            
            {/* Контактная информация */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-2">
                Нужна помощь? Свяжитесь с нами:
              </p>
              <div className="space-y-1 text-sm">
                <a 
                  href="tel:+78121234567" 
                  className="block text-green-600 hover:text-green-700 font-medium"
                >
                  +7 (812) 123-45-67
                </a>
                <a 
                  href="mailto:info@spb-electro.ru" 
                  className="block text-blue-600 hover:text-blue-700"
                >
                  info@spb-electro.ru
                </a>
              </div>
            </div>
            
            {/* Брендинг */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-center gap-2">
                <div className="w-6 h-6 bg-green-600 rounded flex items-center justify-center">
                  <span className="text-white font-bold text-xs">S</span>
                </div>
                <span className="text-gray-700 font-semibold">SPB ELECTRO</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Профессиональный электромонтаж
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Экспорт дополнительного HOC для обертывания компонентов
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={fallback}>
      <Component {...props} />
    </ErrorBoundary>
  );
  
  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
}

export default ErrorBoundary;