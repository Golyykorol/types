import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePortfolio, usePortfolioAdmin, PortfolioProject, PortfolioMedia } from '../../hooks/usePortfolio';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  Save, 
  X, 
  MapPin, 
  Calendar, 
  FileText,
  Image as ImageIcon,
  Eye,
  EyeOff
} from 'lucide-react';

interface ProjectFormData {
  title: string;
  location: string;
  date: string;
  description: string;
  features: string[];
}

const PortfolioEditor: React.FC = () => {
  const { projects, loading, loadProjects } = usePortfolio();
  const { 
    createProject, 
    updateProject, 
    deleteProject, 
    uploadImage, 
    listMedia,
    uploadMediaFiles,
    deleteMedia,
    loading: adminLoading 
  } = usePortfolioAdmin();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [uploadingImageFor, setUploadingImageFor] = useState<string | null>(null);
  const [mediaOpenFor, setMediaOpenFor] = useState<string | null>(null);
  const [mediaByProject, setMediaByProject] = useState<Record<string, PortfolioMedia[]>>({});
  const [uploadingMediaFor, setUploadingMediaFor] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<ProjectFormData>({
    title: '',
    location: '',
    date: new Date().getFullYear().toString(),
    description: '',
    features: []
  });

  const [featuresInput, setFeaturesInput] = useState('');

  // Перезагружаем проекты при монтировании компонента
  useEffect(() => {
    loadProjects();
  }, []);

  const resetForm = () => {
    setFormData({
      title: '',
      location: '',
      date: new Date().getFullYear().toString(),
      description: '',
      features: []
    });
    setFeaturesInput('');
    setEditingProject(null);
  };

  const openCreateForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (project: PortfolioProject) => {
    setFormData({
      title: project.title,
      location: project.location,
      date: project.date,
      description: project.description,
      features: project.features || []
    });
    setFeaturesInput((project.features || []).join(', '));
    setEditingProject(project);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    resetForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.location.trim() || !formData.description.trim()) {
      toast.error('Заполните все обязательные поля');
      return;
    }

    if (formData.description.length > 500) {
      toast.error('Описание не должно превышать 500 символов');
      return;
    }

    const features = featuresInput
      .split(',')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    const projectData = {
      ...formData,
      features
    };

    try {
      if (editingProject) {
        await updateProject(editingProject.id, projectData);
        toast.success('Проект обновлен');
      } else {
        await createProject(projectData);
        toast.success('Проект создан');
      }
      
      closeForm();
      loadProjects(); // Перезагружаем список проектов
    } catch (error) {
      toast.error('Ошибка при сохранении проекта');
    }
  };

  const handleDelete = async (project: PortfolioProject) => {
    if (!confirm(`Удалить проект "${project.title}"?`)) {
      return;
    }

    try {
      await deleteProject(project.id);
      toast.success('Проект удален');
      loadProjects(); // Перезагружаем список проектов
    } catch (error) {
      toast.error('Ошибка при удалении проекта');
    }
  };

  const handleImageUpload = async (project: PortfolioProject, file: File) => {
    setUploadingImageFor(project.id);
    
    try {
      await uploadImage(project.id, file);
      toast.success('Изображение загружено');
      loadProjects(); // Перезагружаем список проектов
    } catch (error) {
      toast.error('Ошибка при загрузке изображения');
    } finally {
      setUploadingImageFor(null);
    }
  };

  const handleFileSelect = (project: PortfolioProject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        handleImageUpload(project, file);
      }
    };
    input.click();
  };

  const toggleMedia = async (project: PortfolioProject) => {
    if (mediaOpenFor === project.id) {
      setMediaOpenFor(null);
      return;
    }
    if (!mediaByProject[project.id]) {
      const items = await listMedia(project.id);
      setMediaByProject(prev => ({ ...prev, [project.id]: items }));
    }
    setMediaOpenFor(project.id);
  };

  const handleMediaSelect = async (project: PortfolioProject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,video/*';
    input.multiple = true;
    input.onchange = async (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length === 0) return;
      setUploadingMediaFor(project.id);
      try {
        await uploadMediaFiles(project.id, files);
        const items = await listMedia(project.id);
        setMediaByProject(prev => ({ ...prev, [project.id]: items }));
        toast.success('Медиа загружены');
      } catch {
        toast.error('Ошибка загрузки медиа');
      } finally {
        setUploadingMediaFor(null);
      }
    };
    input.click();
  };

  const handleMediaDelete = async (project: PortfolioProject, media: PortfolioMedia) => {
    try {
      await deleteMedia(media.id, media.storage_path);
      const items = await listMedia(project.id);
      setMediaByProject(prev => ({ ...prev, [project.id]: items }));
      toast.success('Медиа удалено');
    } catch {
      toast.error('Ошибка удаления медиа');
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Управление портфолио</h2>
          <p className="text-gray-600">Добавляйте и редактируйте проекты портфолио</p>
        </div>
        <Button
          onClick={openCreateForm}
          className="bg-green-500 hover:bg-green-600"
          disabled={loading}
        >
          <Plus className="w-4 h-4 mr-2" />
          Добавить проект
        </Button>
      </div>

      {/* Форма создания/редактирования */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>
                  {editingProject ? 'Редактировать проект' : 'Создать новый проект'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Название проекта *
                      </label>
                      <Input
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Например: Коттедж в Пушкине"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Местоположение *
                      </label>
                      <Input
                        value={formData.location}
                        onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                        placeholder="Например: г. Пушкин, ЛО"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Год завершения *
                    </label>
                    <Input
                      value={formData.date}
                      onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                      placeholder="2024"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Описание * (максимум 500 символов)
                    </label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Опишите проект, его особенности и выполненные работы..."
                      maxLength={500}
                      rows={4}
                      required
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      {formData.description.length}/500 символов
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Особенности (через запятую)
                    </label>
                    <Input
                      value={featuresInput}
                      onChange={(e) => setFeaturesInput(e.target.value)}
                      placeholder="Умный дом, Наружное освещение, Заземление"
                    />
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button
                      type="submit"
                      disabled={adminLoading}
                      className="bg-green-500 hover:bg-green-600"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {editingProject ? 'Сохранить изменения' : 'Создать проект'}
                    </Button>
                    <Button
                      type="button"
                      onClick={closeForm}
                      variant="outline"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Отмена
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Список проектов */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
          <span className="ml-3 text-gray-500">Загружаем проекты...</span>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Card key={project.id} className="overflow-hidden">
              <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200">
                {project.imageUrl ? (
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    <ImageIcon className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <Button
                    size="sm"
                    onClick={() => handleFileSelect(project)}
                    disabled={uploadingImageFor === project.id}
                    className="bg-white/90 text-gray-700 hover:bg-white"
                  >
                    {uploadingImageFor === project.id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-700"></div>
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-lg line-clamp-1">{project.title}</h3>
                  <Badge variant="outline" className="text-xs">
                    {project.date}
                  </Badge>
                </div>
                
                <div className="flex items-center text-gray-500 text-sm mb-2">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span className="line-clamp-1">{project.location}</span>
                </div>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {project.description}
                </p>
                
                {project.features && project.features.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {project.features.slice(0, 3).map((feature, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                    {project.features.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{project.features.length - 3}
                      </Badge>
                    )}
                  </div>
                )}
                
                <div className="text-xs text-gray-400">
                  Создан: {new Date(project.created_at).toLocaleDateString('ru-RU')}
                </div>
              </CardContent>

              {mediaOpenFor === project.id && (
                <div className="px-4 pb-2">
                  <div className="grid grid-cols-4 gap-2">
                    {(mediaByProject[project.id] || []).map((m) => (
                      <div key={m.id} className="relative group">
                        {m.media_type === 'image' ? (
                          <img src={m.public_url || ''} className="w-full h-20 object-cover rounded" />
                        ) : (
                          <video src={m.public_url || ''} className="w-full h-20 object-cover rounded" />
                        )}
                        <button
                          onClick={() => handleMediaDelete(project, m)}
                          className="absolute top-1 right-1 bg-white/90 rounded p-1 opacity-0 group-hover:opacity-100"
                          title="Удалить"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <CardFooter className="p-4 pt-0 flex gap-2">
                <Button
                  size="sm"
                  onClick={() => openEditForm(project)}
                  variant="outline"
                  className="flex-1"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Редактировать
                </Button>
                <Button
                  size="sm"
                  onClick={() => toggleMedia(project)}
                  variant="outline"
                  className="flex-1"
                >
                  {mediaOpenFor === project.id ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                  Медиа
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleMediaSelect(project)}
                  disabled={uploadingMediaFor === project.id}
                  className="flex-1"
                >
                  <Upload className="w-4 h-4 mr-1" />
                  Загрузить медиа
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleDelete(project)}
                  variant="outline"
                  className="text-red-500 hover:text-red-700 hover:border-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {!loading && projects.length === 0 && (
        <div className="text-center py-12">
          <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Нет проектов</h3>
          <p className="text-gray-500 mb-4">Создайте первый проект портфолио</p>
          <Button onClick={openCreateForm} className="bg-green-500 hover:bg-green-600">
            <Plus className="w-4 h-4 mr-2" />
            Добавить проект
          </Button>
        </div>
      )}
    </div>
  );
};

export default PortfolioEditor;