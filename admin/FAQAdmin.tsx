import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, GripVertical, Save, X, ChevronUp, ChevronDown } from 'lucide-react';
import { supabase, isOfflineModeEnabled } from '../../utils/supabase/client';
import { toast } from 'sonner';
import { initializeFAQData } from '../../utils/initializeFAQ';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Ключ для localStorage
const LOCAL_STORAGE_KEY = 'spb_electro_faq_admin';

export default function FAQAdmin() {
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ question: '', answer: '' });
  const [isAdding, setIsAdding] = useState(false);
  const [newForm, setNewForm] = useState({ question: '', answer: '' });
  const [isOffline, setIsOffline] = useState(false);

  // Загрузка FAQ
  const loadFAQs = async () => {
    try {
      // Проверяем офлайн режим
      if (isOfflineModeEnabled()) {
        setIsOffline(true);
        // Загружаем из localStorage
        const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (localData) {
          setFaqs(JSON.parse(localData));
        } else {
          // Инициализируем демо-данными
          initializeFAQData();
          const newData = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (newData) {
            setFaqs(JSON.parse(newData));
          }
        }
        toast.info('Работа в офлайн режиме');
      } else {
        const { data, error } = await supabase
          .from('faq')
          .select('*')
          .order('order_index', { ascending: true });

        if (error) throw error;
        setFaqs(data || []);
        // Сохраняем в localStorage для офлайн режима
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data || []));
      }
    } catch (error: any) {
      console.error('Ошибка загрузки FAQ:', error);
      
      // Детальная диагностика ошибки
      let errorMessage = 'Неизвестная ошибка';
      
      if (error.code === '42P01' || error.message?.includes('relation "faq" does not exist')) {
        errorMessage = 'Таблица FAQ не существует в базе данных';
      } else if (error.message?.includes('Failed to fetch')) {
        errorMessage = 'Нет подключения к Supabase';
      } else if (error.code === '42501') {
        errorMessage = 'Нет прав доступа к таблице FAQ';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      console.error('Детали ошибки FAQ:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint
      });
      
      // Пытаемся загрузить из localStorage при ошибке
      const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (localData) {
        setFaqs(JSON.parse(localData));
        setIsOffline(true);
        toast.warning(`Офлайн режим: ${errorMessage}`);
      } else {
        // Если localStorage пуст - инициализируем демо-данными
        const initialized = initializeFAQData();
        if (initialized) {
          const newData = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (newData) {
            setFaqs(JSON.parse(newData));
            setIsOffline(true);
            toast.info('FAQ инициализированы демо-данными (офлайн режим)');
          }
        } else {
          toast.error(`Ошибка: ${errorMessage}`);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFAQs();
  }, []);

  // Добавление нового вопроса
  const handleAdd = async () => {
    if (!newForm.question.trim() || !newForm.answer.trim()) {
      toast.error('Заполните вопрос и ответ');
      return;
    }

    try {
      const maxOrder = Math.max(...faqs.map(f => f.order_index), 0);
      const newFAQ: FAQItem = {
        id: `local_${Date.now()}`,
        question: newForm.question.trim(),
        answer: newForm.answer.trim(),
        order_index: maxOrder + 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      if (isOffline || isOfflineModeEnabled()) {
        // Офлайн режим - сохраняем локально
        const updatedFaqs = [...faqs, newFAQ];
        setFaqs(updatedFaqs);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedFaqs));
        toast.success('Вопрос добавлен (офлайн режим)');
      } else {
        // Онлайн режим - сохраняем в Supabase
        const { error } = await supabase
          .from('faq')
          .insert([{
            question: newForm.question.trim(),
            answer: newForm.answer.trim(),
            order_index: maxOrder + 1
          }]);

        if (error) throw error;
        toast.success('Вопрос добавлен');
        await loadFAQs();
      }

      setNewForm({ question: '', answer: '' });
      setIsAdding(false);
    } catch (error: any) {
      console.error('Ошибка добавления FAQ:', error);
      
      // При ошибке переключаемся в офлайн режим
      setIsOffline(true);
      const maxOrder = Math.max(...faqs.map(f => f.order_index), 0);
      const newFAQ: FAQItem = {
        id: `local_${Date.now()}`,
        question: newForm.question.trim(),
        answer: newForm.answer.trim(),
        order_index: maxOrder + 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      const updatedFaqs = [...faqs, newFAQ];
      setFaqs(updatedFaqs);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedFaqs));
      
      toast.warning('Вопрос добавлен локально (нет связи с базой данных)');
      setNewForm({ question: '', answer: '' });
      setIsAdding(false);
    }
  };

  // Обновление вопроса
  const handleUpdate = async (id: string) => {
    if (!editForm.question.trim() || !editForm.answer.trim()) {
      toast.error('Заполните вопрос и ответ');
      return;
    }

    try {
      const { error } = await supabase
        .from('faq')
        .update({
          question: editForm.question.trim(),
          answer: editForm.answer.trim()
        })
        .eq('id', id);

      if (error) throw error;

      toast.success('Вопрос обновлен');
      setEditingId(null);
      await loadFAQs();
    } catch (error) {
      console.error('Ошибка обновления:', error);
      toast.error('Ошибка обновления вопроса');
    }
  };

  // Удаление вопроса
  const handleDelete = async (id: string) => {
    if (!confirm('Удалить этот вопрос?')) return;

    try {
      if (isOffline || isOfflineModeEnabled() || id.startsWith('local_')) {
        // Офлайн режим - удаляем локально
        const updatedFaqs = faqs.filter(f => f.id !== id);
        setFaqs(updatedFaqs);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedFaqs));
        toast.success('Вопрос удален (офлайн режим)');
      } else {
        // Онлайн режим
        const { error } = await supabase
          .from('faq')
          .delete()
          .eq('id', id);

        if (error) throw error;
        toast.success('Вопрос удален');
        await loadFAQs();
      }
    } catch (error) {
      console.error('Ошибка удаления:', error);
      // При ошибке удаляем локально
      const updatedFaqs = faqs.filter(f => f.id !== id);
      setFaqs(updatedFaqs);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedFaqs));
      toast.warning('Вопрос удален локально');
    }
  };

  // Переключение активности
  const toggleActive = async (id: string, is_active: boolean) => {
    try {
      const { error } = await supabase
        .from('faq')
        .update({ is_active: !is_active })
        .eq('id', id);

      if (error) throw error;

      toast.success(is_active ? 'Вопрос скрыт' : 'Вопрос активирован');
      await loadFAQs();
    } catch (error) {
      console.error('Ошибка изменения статуса:', error);
      toast.error('Ошибка изменения статуса');
    }
  };

  // Изменение порядка
  const moveItem = async (id: string, direction: 'up' | 'down') => {
    const index = faqs.findIndex(f => f.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === faqs.length - 1)) {
      return;
    }

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const swapItem = faqs[newIndex];
    const currentItem = faqs[index];

    try {
      // Меняем местами order_index
      await supabase
        .from('faq')
        .update({ order_index: swapItem.order_index })
        .eq('id', currentItem.id);

      await supabase
        .from('faq')
        .update({ order_index: currentItem.order_index })
        .eq('id', swapItem.id);

      await loadFAQs();
      toast.success('Порядок изменен');
    } catch (error) {
      console.error('Ошибка изменения порядка:', error);
      toast.error('Ошибка изменения порядка');
    }
  };

  if (loading) {
    return <div className="p-4">Загрузка...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Кнопка добавления */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold">Управление FAQ ({faqs.length})</h3>
          {(isOffline || isOfflineModeEnabled()) && (
            <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-md">
              Офлайн режим
            </span>
          )}
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            <Plus className="h-4 w-4" />
            Добавить вопрос
          </button>
        )}
      </div>

      {/* Форма добавления */}
      {isAdding && (
        <div className="bg-gray-50 p-4 rounded-lg border-2 border-green-500">
          <h4 className="font-semibold mb-3">Новый вопрос</h4>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Вопрос"
              value={newForm.question}
              onChange={(e) => setNewForm({ ...newForm, question: e.target.value })}
              className="w-full px-3 py-2 border rounded-md"
            />
            <textarea
              placeholder="Ответ"
              value={newForm.answer}
              onChange={(e) => setNewForm({ ...newForm, answer: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border rounded-md"
            />
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                <Save className="h-4 w-4" />
                Сохранить
              </button>
              <button
                onClick={() => {
                  setIsAdding(false);
                  setNewForm({ question: '', answer: '' });
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Список вопросов */}
      <div className="space-y-3">
        {faqs.map((faq, index) => (
          <div 
            key={faq.id} 
            className={`bg-white p-4 rounded-lg border ${!faq.is_active ? 'opacity-50' : ''}`}
          >
            {editingId === faq.id ? (
              // Режим редактирования
              <div className="space-y-3">
                <input
                  type="text"
                  value={editForm.question}
                  onChange={(e) => setEditForm({ ...editForm, question: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                />
                <textarea
                  value={editForm.answer}
                  onChange={(e) => setEditForm({ ...editForm, answer: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border rounded-md"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdate(faq.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    <Save className="h-4 w-4" />
                    Сохранить
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            ) : (
              // Режим просмотра
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{faq.question}</h4>
                    <p className="text-gray-600 mt-1">{faq.answer}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    {/* Кнопки порядка */}
                    <button
                      onClick={() => moveItem(faq.id, 'up')}
                      disabled={index === 0}
                      className={`p-1 rounded ${index === 0 ? 'text-gray-300' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => moveItem(faq.id, 'down')}
                      disabled={index === faqs.length - 1}
                      className={`p-1 rounded ${index === faqs.length - 1 ? 'text-gray-300' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-3 pt-3 border-t">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span>#{index + 1}</span>
                    {!faq.is_active && <span className="text-red-500">(Скрыт)</span>}
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleActive(faq.id, faq.is_active)}
                      className={`px-3 py-1 text-sm rounded-md ${
                        faq.is_active 
                          ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' 
                          : 'bg-green-100 text-green-800 hover:bg-green-200'
                      }`}
                    >
                      {faq.is_active ? 'Скрыть' : 'Показать'}
                    </button>
                    <button
                      onClick={() => {
                        setEditingId(faq.id);
                        setEditForm({ question: faq.question, answer: faq.answer });
                      }}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(faq.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {faqs.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          Нет вопросов. Добавьте первый вопрос!
        </div>
      )}
    </div>
  );
}
