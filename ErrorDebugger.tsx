import React from 'react';

interface ErrorDebuggerProps {
  children: React.ReactNode;
}

interface ErrorDebuggerState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorDebugger extends React.Component<ErrorDebuggerProps, ErrorDebuggerState> {
  constructor(props: ErrorDebuggerProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorDebuggerState> {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.group('🚨 SPB ELECTRO - Error Caught');
    console.error('Error:', error);
    console.error('Component Stack:', errorInfo.componentStack);
    console.error('Error Boundary:', this.constructor.name);
    console.groupEnd();

    this.setState({
      error,
      errorInfo
    });

    // В development режиме показываем подробную информацию
    if (process.env.NODE_ENV === 'development') {
      this.logDetailedError(error, errorInfo);
    }
  }

  private logDetailedError(error: Error, errorInfo: React.ErrorInfo) {
    console.group('🔍 Detailed Error Information');
    
    console.log('📋 Error Details:');
    console.log('- Name:', error.name);
    console.log('- Message:', error.message);
    console.log('- Stack:', error.stack);
    
    console.log('📋 Component Stack:');
    console.log(errorInfo.componentStack);
    
    console.log('📋 Browser Information:');
    console.log('- User Agent:', navigator.userAgent);
    console.log('- URL:', window.location.href);
    console.log('- Timestamp:', new Date().toISOString());
    
    // Проверяем состояние приложения
    console.log('📋 Application State:');
    try {
      console.log('- Online:', navigator.onLine);
      console.log('- Local Storage Available:', typeof localStorage !== 'undefined');
      console.log('- Session Storage Available:', typeof sessionStorage !== 'undefined');
    } catch (stateError) {
      console.warn('- State check failed:', stateError);
    }
    
    console.groupEnd();
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const isDevelopment = process.env.NODE_ENV === 'development';
      
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-6">
            <div className="text-center mb-6">
              <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Упс! Произошла ошибка
              </h1>
              <p className="text-gray-600 mb-4">
                Что-то пошло не так, но мы уже работаем над исправлением
              </p>
            </div>

            {isDevelopment && this.state.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <h3 className="font-semibold text-red-800 mb-2">Информация для разработчика:</h3>
                <div className="text-sm text-red-700 mb-2">
                  <strong>Ошибка:</strong> {this.state.error.name}
                </div>
                <div className="text-sm text-red-700 mb-2">
                  <strong>Сообщение:</strong> {this.state.error.message}
                </div>
                {this.state.error.stack && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm font-semibold text-red-800">
                      Стек вызовов
                    </summary>
                    <pre className="mt-2 text-xs text-red-600 bg-red-100 p-2 rounded overflow-x-auto">
                      {this.state.error.stack}
                    </pre>
                  </details>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleRetry}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
              >
                Попробовать снова
              </button>
              <button
                onClick={this.handleReload}
                className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Перезагрузить страницу
              </button>
            </div>

            {!isDevelopment && (
              <div className="mt-6 text-center text-sm text-gray-500">
                <p>Если проблема повторяется, обратитесь в техподдержку:</p>
                <a href="tel:+78121234567" className="text-green-600 hover:text-green-700">
                  +7 (812) 123-45-67
                </a>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorDebugger;