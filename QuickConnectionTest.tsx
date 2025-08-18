import React, { useState } from 'react';
import { supabase } from '../utils/supabase/client';
import { safeCallPublicEdgeFunction } from '../config/edge';
import { isDevelopment } from '../utils/env';

interface TestResult {
  method: string;
  status: 'success' | 'error';
  message: string;
  duration: number;
}

export const QuickConnectionTest: React.FC = () => {
  const [isTestingRequests, setIsTestingRequests] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [showResults, setShowResults] = useState(false);

  const testRequestSubmission = async () => {
    setIsTestingRequests(true);
    setTestResults([]);
    setShowResults(true);

    const results: TestResult[] = [];
    const testData = {
      name: 'Тест Система',
      phone: '+7999000TEST',
      email: 'test@spbelectro.ru',
      service: 'Тест подключения',
      message: 'Тестовое сообщение для проверки работы системы',
      timestamp: new Date().toISOString(),
      source: 'connection_test'
    };

    // Тест 1: Edge Functions
    const startTime1 = Date.now();
    try {
      const result = await safeCallPublicEdgeFunction('/requests', {
        method: 'POST',
        body: JSON.stringify(testData)
      });

      const duration1 = Date.now() - startTime1;
      
      if (result.success) {
        results.push({
          method: 'Edge Functions',
          status: 'success',
          message: 'Заявка отправлена через Edge Functions',
          duration: duration1
        });
      } else {
        results.push({
          method: 'Edge Functions',
          status: 'error',
          message: result.error || 'Edge Functions недоступны',
          duration: duration1
        });
      }
    } catch (error: any) {
      results.push({
        method: 'Edge Functions',
        status: 'error',
        message: `Ошибка: ${error.message}`,
        duration: Date.now() - startTime1
      });
    }

    // Тест 2: Прямое сохранение в Supabase
    const startTime2 = Date.now();
    try {
      const { data, error } = await supabase
        .from('requests')
        .insert([{
          name: testData.name,
          phone: testData.phone,
          email: testData.email,
          service: testData.service,
          message: testData.message,
          status: 'new'
        }])
        .select()
        .single();

      const duration2 = Date.now() - startTime2;

      if (!error && data) {
        results.push({
          method: 'Supabase Direct',
          status: 'success',
          message: `Заявка сохранена в БД (ID: ${data.id})`,
          duration: duration2
        });

        // Удаляем тестовую заявку
        try {
          await supabase.from('requests').delete().eq('id', data.id);
        } catch (deleteError) {
          console.warn('Не удалось удалить тестовую заявку:', deleteError);
        }
      } else {
        results.push({
          method: 'Supabase Direct',
          status: 'error',
          message: error?.message || 'Неизвестная ошибка БД',
          duration: duration2
        });
      }
    } catch (error: any) {
      results.push({
        method: 'Supabase Direct',
        status: 'error',
        message: `Ошибка БД: ${error.message}`,
        duration: Date.now() - startTime2
      });
    }

    // Тест 3: KV Store fallback
    const startTime3 = Date.now();
    try {
      const testKey = `test_request_${Date.now()}`;
      const { error } = await supabase
        .from('requests')
        .upsert({
          key: testKey,
          value: testData
        });

      const duration3 = Date.now() - startTime3;

      if (!error) {
        results.push({
          method: 'KV Store',
          status: 'success',
          message: 'Заявка сохранена в KV Store',
          duration: duration3
        });

        // Удаляем тестовую запись
        try {
          // KV store больше не используется
        } catch (deleteError) {
          console.warn('Не удалось удалить тестовую запись KV:', deleteError);
        }
      } else {
        results.push({
          method: 'KV Store',
          status: 'error',
          message: error.message || 'Ошибка KV Store',
          duration: duration3
        });
      }
    } catch (error: any) {
      results.push({
        method: 'KV Store',
        status: 'error',
        message: `Ошибка KV: ${error.message}`,
        duration: Date.now() - startTime3
      });
    }

    setTestResults(results);
    setIsTestingRequests(false);
  };

  if (!isDevelopment()) {
    return null;
  }

  const hasSuccessfulMethod = testResults.some(r => r.status === 'success');

  return (
    <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">📝 Тест заявок</h3>
        <button 
          onClick={() => setShowResults(!showResults)}
          className="text-xs text-gray-500"
        >
          {showResults ? 'Скрыть' : 'Показать'}
        </button>
      </div>

      <button
        onClick={testRequestSubmission}
        disabled={isTestingRequests}
        className="w-full bg-blue-600 text-white text-xs py-2 px-3 rounded hover:bg-blue-700 disabled:opacity-50 mb-3"
      >
        {isTestingRequests ? '🔄 Тестируем...' : '🧪 Тест отправки заявок'}
      </button>

      {showResults && testResults.length > 0 && (
        <div className="space-y-2 text-xs">
          <div className={`p-2 rounded text-center ${
            hasSuccessfulMethod 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {hasSuccessfulMethod ? (
              <div>
                <strong>✅ Заявки работают!</strong><br/>
                Хотя бы один метод доступен
              </div>
            ) : (
              <div>
                <strong>❌ Все методы недоступны</strong><br/>
                Заявки не отправляются
              </div>
            )}
          </div>

          {testResults.map((result, index) => (
            <div key={index} className="border-l-4 pl-2" 
                 style={{ borderColor: result.status === 'success' ? '#22c55e' : '#ef4444' }}>
              <div className="flex items-center justify-between">
                <span className="font-medium">{result.method}</span>
                <span className={result.status === 'success' ? 'text-green-600' : 'text-red-600'}>
                  {result.status === 'success' ? '✅' : '❌'}
                </span>
              </div>
              <div className="text-gray-600">{result.message}</div>
              <div className="text-gray-400">{result.duration}ms</div>
            </div>
          ))}
        </div>
      )}

      {!hasSuccessfulMethod && testResults.length > 0 && (
        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs">
          <strong>💡 Рекомендации:</strong><br/>
          • Проверьте переменные окружения<br/>
          • Убедитесь что Supabase проект активен<br/>
          • Заявки сохраняются локально как fallback
        </div>
      )}
    </div>
  );
};

export default QuickConnectionTest;