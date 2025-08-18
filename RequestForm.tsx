import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { updateHashEncoded } from '../utils/urlEncoder';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Phone, Clock, Shield, CheckCircle, X } from 'lucide-react';
import { safeCallPublicEdgeFunction } from '../config/edge';
import { supabase } from '../utils/supabase/client';
import { toast } from 'sonner';

interface RequestFormProps {
  isOpen?: boolean;
  onClose?: () => void;
  prefilledService?: string;
}

function shouldAutoOpen() {
  try {
    const url = new URL(window.location.href);
    // Проверяем оригинальный хэш и декодированный
    const hash = url.hash;
    const decodedHash = hash ? decodeURIComponent(hash) : '';
    // Проверяем оба варианта - #request и #заявка (в любом виде)
    if (hash === '#request' || decodedHash === '#request' || 
        hash === '#%D0%B7%D0%B0%D1%8F%D0%B2%D0%BA%D0%B0' || decodedHash === '#заявка') {
      return true;
    }
    if (url.searchParams.get('request') === 'open') return true;
    if (localStorage.getItem('requestFormOpen') === '1') return true;
  } catch {}
  return false;
}

export default function RequestForm({ isOpen = false, onClose, prefilledService = '' }: RequestFormProps) {
  const [open, setOpen] = useState<boolean>(isOpen);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    service: prefilledService,
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Sync external isOpen prop with internal state
  useEffect(() => {
    setOpen(isOpen);
  }, [isOpen]);

  // Auto-open logic for backward compatibility
  useEffect(() => {
    if (!open && shouldAutoOpen()) {
      console.warn('🔥 RequestForm auto-open by URL/localStorage trigger');
      setOpen(true);
      // Очищаем хэш после открытия формы
      if (window.location.hash === '#request' || 
          window.location.hash === '#%D0%B7%D0%B0%D1%8F%D0%B2%D0%BA%D0%B0' ||
          decodeURIComponent(window.location.hash) === '#заявка') {
        updateHashEncoded('');
      }
    }
  }, [open]);

  // Update service when prefilledService changes
  useEffect(() => {
    if (prefilledService) {
      setFormData(prev => ({ ...prev, service: prefilledService }));
    }
  }, [prefilledService]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.id]: e.target.value
    }));
  };

  const handleClose = () => {
    setOpen(false);
    localStorage.setItem('requestFormOpen', '0');
    onClose?.();
    // Reset form
    setFormData({
      name: '',
      phone: '',
      email: '',
      service: prefilledService,
      message: ''
    });
    setIsSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast.error('Заполните обязательные поля');
      return;
    }
    
    if (formData.phone.length < 10) {
      toast.error('Введите корректный номер телефона');
      return;
    }

    setIsSubmitting(true);

    const requestData = {
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      service: formData.service || 'Общая заявка',
      message: formData.message,
      timestamp: new Date().toISOString(),
      source: 'request_form'
    };

    try {
      // Попытка 1: Через Edge Functions
      console.log('🔄 Попытка отправки через Edge Functions...');
      const result = await safeCallPublicEdgeFunction('/requests', {
        method: 'POST',
        body: JSON.stringify(requestData)
      });

      if (result.success) {
        console.log('✅ Заявка отправлена через Edge Functions:', result);
        setIsSuccess(true);
        toast.success('Заявка отправлена! Мы свяжемся с вами в ближайшее время.');
        
        setTimeout(() => {
          handleClose();
        }, 2000);
        return;
      }

      throw new Error(result.error || 'Edge Functions недоступны');
    } catch (edgeFunctionError) {
      console.warn('⚠️ Edge Functions недоступны, пробуем прямое сохранение в Supabase...', edgeFunctionError);
      
      try {
        // Попытка 2: Прямое сохранение в таблицу requests
        const { data, error } = await supabase
          .from('requests')
          .insert([{
            name: requestData.name,
            phone: requestData.phone,
            email: requestData.email,
            service: requestData.service,
            message: requestData.message,
            status: 'new'
          }])
          .select()
          .single();

        if (!error && data) {
          console.log('✅ Заявка сохранена прямо в Supabase:', data);
          setIsSuccess(true);
          toast.success('Заявка отправлена! Мы свяжемся с вами в ближайшее время.');
          
          setTimeout(() => {
            handleClose();
          }, 2000);
          return;
        }

        throw new Error(error?.message || 'Ошибка сохранения в таблицу requests');
      } catch (supabaseDirectError) {
        console.warn('⚠️ Прямое сохранение в requests не удалось, пробуем KV store...', supabaseDirectError);
        
        // KV store больше не используется, сохраняем локально
          
          // Fallback: Локальное сохранение
          try {
            const localRequests = JSON.parse(localStorage.getItem('spb_electro_requests') || '[]');
            localRequests.push({
              ...requestData,
              id: `local_${Date.now()}`,
              source: 'request_form_offline'
            });
            localStorage.setItem('spb_electro_requests', JSON.stringify(localRequests));
            
            setIsSuccess(true);
            try {
              const { useSiteSettings } = await import('../hooks/useSiteSettings');
              const { settings } = useSiteSettings();
              toast.success(`Заявка сохранена локально! Мы свяжемся с вами при восстановлении связи. Также вы можете позвонить нам: ${settings.phone}`);
            } catch {
              toast.success('Заявка сохранена локально! Мы свяжемся с вами при восстановлении связи.');
            }
            
            setTimeout(() => {
              handleClose();
            }, 3000);
          } catch (localStorageError) {
            console.error('❌ Все методы сохранения не удались:', localStorageError);
            try {
              const { useSiteSettings } = await import('../hooks/useSiteSettings');
              const { settings } = useSiteSettings();
              toast.error(`Ошибка при отправке заявки. Свяжитесь с нами по телефону: ${settings.phone}`);
            } catch {
              toast.error('Ошибка при отправке заявки.');
            }
          }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[500px] w-[95vw]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Phone className="w-5 h-5 text-primary" />
            <span>Оставить заявку</span>
          </DialogTitle>
          <DialogDescription>
            Оставьте свои контакты и мы перезвоним в течение 15 минут для 
            бесплатной консультации и расчета стоимости работ.
          </DialogDescription>
        </DialogHeader>
        
        {isSuccess ? (
          <div className="text-center py-8">
            <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Заявка отправлена!</h3>
            <p className="text-muted-foreground">Мы перезвоним вам в течение 15 минут</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Ваше имя *</Label>
              <Input 
                id="name" 
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Введите ваше имя" 
                required 
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Телефон *</Label>
              <Input 
                id="phone" 
                type="tel" 
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="+7 (___) ___-__-__" 
                required 
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email (необязательно)</Label>
              <Input 
                id="email" 
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="your@email.com" 
              />
            </div>

            {prefilledService && (
              <div className="space-y-2">
                <Label htmlFor="service">Услуга</Label>
                <Input 
                  id="service"
                  value={formData.service}
                  onChange={handleInputChange}
                  placeholder="Тип услуги"
                />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="message">Сообщение</Label>
              <Textarea 
                id="message" 
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Опишите какие работы нужно выполнить..."
                rows={3}
              />
            </div>

            <div className="bg-green-50 p-4 rounded-lg space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <Clock className="w-4 h-4 text-primary" />
                <span>Перезвоним в течение 15 минут</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Shield className="w-4 h-4 text-primary" />
                <span>Бесплатная консультация и выезд мастера</span>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Button type="submit" disabled={isSubmitting} className="flex-1">
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Отправляем...
                  </div>
                ) : (
                  'Отправить заявку'
                )}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Отмена
              </Button>
            </div>
            
            <p className="text-xs text-muted-foreground text-center">
              Нажимая кнопку, вы соглашаетесь с обработкой персональных данных
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}