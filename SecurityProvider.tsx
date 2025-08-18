import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  initializeSecurity, 
  SecureTokenManager, 
  RateLimiter,
  getSecureEnvVar,
  isValidUrl 
} from '../utils/security-headers';
import { envValidator } from '../utils/envValidator';

interface SecurityContextType {
  isSecureConnection: boolean;
  cspEnabled: boolean;
  rateLimiter: RateLimiter;
  tokenManager: typeof SecureTokenManager;
  environment: {
    isProduction: boolean;
    isDevelopment: boolean;
    isValid: boolean;
    errors: string[];
  };
  validateUrl: (url: string) => boolean;
  getSecureVar: (key: string, defaultValue?: string) => string;
}

const SecurityContext = createContext<SecurityContextType | null>(null);

export const useSecurityContext = () => {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurityContext must be used within SecurityProvider');
  }
  return context;
};

interface SecurityProviderProps {
  children: React.ReactNode;
}

export const SecurityProvider: React.FC<SecurityProviderProps> = ({ children }) => {
  const [securityState, setSecurityState] = useState<{
    isSecureConnection: boolean;
    cspEnabled: boolean;
    environmentValid: boolean;
    environmentErrors: string[];
  }>({
    isSecureConnection: false,
    cspEnabled: false,
    environmentValid: false,
    environmentErrors: []
  });

  // Rate limiter для общих операций
  const rateLimiter = new RateLimiter(10, 60000); // 10 запросов в минуту

  useEffect(() => {
    // Инициализация безопасности
    initializeSecurity();

    // Проверка окружения
    const envValidation = envValidator.validate();
    
    // Обновление состояния безопасности
    setSecurityState({
      isSecureConnection: window.location.protocol === 'https:' || 
                         window.location.hostname === 'localhost',
      cspEnabled: !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'),
      environmentValid: envValidation.isValid,
      environmentErrors: envValidation.errors
    });

    // Логирование статуса безопасности
    if (import.meta.env.DEV) {
      console.group('🔒 SPB ELECTRO Security Status');
      console.log('Secure Connection:', securityState.isSecureConnection);
      console.log('CSP Enabled:', securityState.cspEnabled);
      console.log('Environment Valid:', envValidation.isValid);
      if (envValidation.errors.length > 0) {
        console.warn('Environment Errors:', envValidation.errors);
      }
      console.groupEnd();
    }
  }, []);

  const contextValue: SecurityContextType = {
    isSecureConnection: securityState.isSecureConnection,
    cspEnabled: securityState.cspEnabled,
    rateLimiter,
    tokenManager: SecureTokenManager,
    environment: {
      isProduction: import.meta.env.PROD,
      isDevelopment: import.meta.env.DEV,
      isValid: securityState.environmentValid,
      errors: securityState.environmentErrors
    },
    validateUrl: isValidUrl,
    getSecureVar: getSecureEnvVar
  };

  return (
    <SecurityContext.Provider value={contextValue}>
      {children}
      <SecurityWarnings />
    </SecurityContext.Provider>
  );
};

// Компонент для отображения предупреждений безопасности
const SecurityWarnings: React.FC = () => {
  const { environment, isSecureConnection } = useSecurityContext();

  // Показываем предупреждения только в development
  if (!environment.isDevelopment) return null;

  return (
    <div style={{ 
      position: 'fixed', 
      top: 0, 
      right: 0, 
      zIndex: 9999, 
      maxWidth: '300px',
      padding: '10px',
      backgroundColor: '#ff4444',
      color: 'white',
      fontSize: '12px',
      display: (!environment.isValid || !isSecureConnection) ? 'block' : 'none'
    }}>
      <strong>⚠️ Security Warnings:</strong>
      {!isSecureConnection && (
        <div>• Insecure connection (not HTTPS)</div>
      )}
      {!environment.isValid && (
        <div>• Environment configuration errors</div>
      )}
      {environment.errors.map((error, index) => (
        <div key={index}>• {error}</div>
      ))}
    </div>
  );
};

export default SecurityProvider;
