
import React, { useState, useRef, useCallback, useMemo } from 'react';
import { 
  Download, 
  Sparkles, 
  Layout, 
  ChevronRight, 
  ChevronLeft, 
  Settings2,
  Trash2,
  Plus,
  Palette,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Type as TypeIcon,
  Code,
  Upload,
  X,
  Monitor,
  Square
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { generateCarouselContent } from './services/geminiService';
import { Slide, ThemeConfig, AppStatus } from './types';

// Logo options
const LOGO_OPTIONS = [
  { id: 'logo-1', src: './logooo/logo-1.png', name: 'شعار 1' },
  { id: 'logo-2', src: './logooo/logo-2.png', name: 'شعار 2' },
  { id: 'logo-3', src: './logooo/logo-3.png', name: 'شعار 3' },
  { id: 'logo-4', src: './logooo/logo-4.png', name: 'شعار 4' }
];

const THEMES: ThemeConfig[] = [
  {
    id: 'al-tajer-default',
    name: 'التاجر الرقمي',
    primaryColor: '#2563EB',
    accentColor: '#1D4ED8',
    bgGradient: 'from-white to-slate-50',
    textColor: '#0F172A',
    secondaryTextColor: '#4B5563',
    badgeBg: 'bg-blue-500/10'
  },
  {
    id: 'mint-fresh',
    name: 'النعناع المنعش',
    primaryColor: '#10B981',
    accentColor: '#059669',
    bgGradient: 'from-white to-emerald-50',
    textColor: '#0F172A',
    secondaryTextColor: '#4B5563',
    badgeBg: 'bg-emerald-500/10'
  },
  {
    id: 'purple-soft',
    name: 'الأرجواني الهادئ',
    primaryColor: '#8B5CF6',
    accentColor: '#7C3AED',
    bgGradient: 'from-white to-violet-50',
    textColor: '#0F172A',
    secondaryTextColor: '#4B5563',
    badgeBg: 'bg-violet-500/10'
  },
  {
    id: 'orange-alert',
    name: 'البرتقالي الحيوي',
    primaryColor: '#F97316',
    accentColor: '#EA580C',
    bgGradient: 'from-white to-orange-50',
    textColor: '#0F172A',
    secondaryTextColor: '#4B5563',
    badgeBg: 'bg-orange-500/10'
  },
  {
    id: 'slate-professional',
    name: 'الاحترافي',
    primaryColor: '#475569',
    accentColor: '#334155',
    bgGradient: 'from-white to-slate-100',
    textColor: '#0F172A',
    secondaryTextColor: '#4B5563',
    badgeBg: 'bg-slate-500/10'
  },
  {
    id: 'dark-elegant',
    name: 'الأنيق الداكن',
    primaryColor: '#2563EB',
    accentColor: '#1D4ED8',
    bgGradient: 'from-slate-900 to-slate-950',
    textColor: '#FFFFFF',
    secondaryTextColor: '#CBD5E1',
    badgeBg: 'bg-blue-500/20'
  }
];

const INITIAL_SLIDES: Slide[] = [
  {
    id: '1',
    title: 'مستقبل الاقتصاد الرقمي',
    subtitle: 'كيف غير الذكاء الاصطناعي موازين القوى في الأسواق العالمية ٢٠٢٥',
    description: 'تحليلات حصرية • قناة المستثمر',
    category: 'ذكاء الأعمال',
    bgOpacity: 0.2,
    bgScale: 1
  }
];

type TabType = 'ai' | 'content' | 'theme' | 'css';
type AspectRatio = 'square' | 'youtube';

const App: React.FC = () => {
  const [slides, setSlides] = useState<Slide[]>(INITIAL_SLIDES);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(THEMES[0]);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('ai');
  const [customCss, setCustomCss] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('youtube');

  const previewRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setStatus(AppStatus.GENERATING);
    setError(null);
    try {
      const data = await generateCarouselContent(prompt);
      const enrichedData = data.map((s: any) => ({
        ...s,
        bgOpacity: 0.15,
        bgScale: 1.1
      }));
      setSlides(enrichedData);
      setCurrentSlideIndex(0);
      setStatus(AppStatus.IDLE);
      setActiveTab('content');
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء التوليد");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleExport = useCallback(async () => {
    if (previewRef.current === null) return;
    setStatus(AppStatus.EXPORTING);
    try {
      const dataUrl = await toPng(previewRef.current, { 
        cacheBust: true, 
        pixelRatio: 3,
        backgroundColor: '#000' 
      });
      const link = document.createElement('a');
      link.download = `investor-export-${currentSlideIndex + 1}.png`;
      link.href = dataUrl;
      link.click();
      setStatus(AppStatus.IDLE);
    } catch (err) {
      setError("فشل تصدير الصورة");
      setStatus(AppStatus.ERROR);
    }
  }, [currentSlideIndex]);

  const updateSlide = (field: keyof Slide, value: any) => {
    const updated = [...slides];
    updated[currentSlideIndex] = { ...updated[currentSlideIndex], [field]: value };
    setSlides(updated);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateSlide('backgroundImage', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const currentSlide = slides[currentSlideIndex];

  return (
    <div className="studio-container">
      {/* Sidebar - Controls */}
      <aside className="sidebar">

        {/* Header */}
        <div className="sidebar-header">
          <div className="flex items-center gap-3">
            <div className="studio-logo">
              <Monitor className="w-6 h-6" />
            </div>
            <div>
              <h1 className="studio-title">استوديو المحتوى</h1>
              <p className="studio-version">Studio v5.1</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="tab-nav">
          {[
            { id: 'ai', icon: Sparkles, label: 'ذكاء' },
            { id: 'content', icon: TypeIcon, label: 'محتوى' },
            { id: 'theme', icon: Palette, label: 'تصميم' },
            { id: 'css', icon: Code, label: 'CSS' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            >
              <tab.icon className={`tab-icon w-4 h-4 ${activeTab === tab.id ? 'text-amber-400' : ''}`} />
              <span className="tab-label">{tab.label}</span>
              {activeTab === tab.id && <div className="tab-indicator" />}
            </button>
          ))}
        </div>

        <div className="sidebar-content custom-scrollbar">

          {/* ASPECT RATIO PICKER */}
          <div className="section-card">
             <label className="section-label">قياس الشريحة</label>
             <div className="aspect-ratio-picker">
                <button
                  onClick={() => setAspectRatio('youtube')}
                  className={`aspect-ratio-btn ${aspectRatio === 'youtube' ? 'active' : 'default'}`}
                >
                  <Monitor className="w-4 h-4" />
                  يوتيوب (16:9)
                </button>
                <button
                  onClick={() => setAspectRatio('square')}
                  className={`aspect-ratio-btn ${aspectRatio === 'square' ? 'active' : 'default'}`}
                >
                  <Square className="w-4 h-4" />
                  مربع (1:1)
                </button>
             </div>
          </div>

          {/* AI TAB */}
          {activeTab === 'ai' && (
            <div className="fade-in">
              <label className="input-label">توليد أفكار المحتوى</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="أدخل موضوعاً..."
                className="input-field textarea mb-4"
              />
              <button
                onClick={handleGenerate}
                disabled={status === AppStatus.GENERATING}
                className="btn btn-primary"
              >
                {status === AppStatus.GENERATING ? <div className="spinner" /> : <Sparkles className="w-5 h-5" />}
                {status === AppStatus.GENERATING ? 'جاري التوليد...' : 'توليد محتوى متكامل'}
              </button>
            </div>
          )}

          {/* CONTENT TAB */}
          {activeTab === 'content' && (
            <div className="fade-in space-y-6">
              <div>
                <label className="input-label">العنوان الرئيسي</label>
                <textarea
                  value={currentSlide?.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="input-field"
                  rows={2}
                />
              </div>
              <div>
                <label className="input-label">العنوان الفرعي</label>
                <textarea
                  value={currentSlide?.subtitle}
                  onChange={(e) => updateSlide('subtitle', e.target.value)}
                  className="input-field"
                  rows={3}
                />
              </div>

              {/* Background Image Upload */}
              <div className="upload-section">
                <label className="input-label">صورة الخلفية</label>
                {!currentSlide?.backgroundImage ? (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="upload-btn"
                  >
                    <Upload className="w-6 h-6" />
                    <span className="text-xs">ارفع صورة شفافة</span>
                  </button>
                ) : (
                  <div className="space-y-4">
                    <div className="upload-preview group">
                      <img src={currentSlide.backgroundImage} className="w-full h-full object-contain p-2" alt="Preview" />
                      <button
                        onClick={() => updateSlide('backgroundImage', undefined)}
                        className="upload-remove-btn"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="slider-grid">
                       <div>
                         <label className="slider-label">الشفافية</label>
                         <input type="range" min="0" max="1" step="0.01" value={currentSlide.bgOpacity || 0.2} onChange={(e) => updateSlide('bgOpacity', parseFloat(e.target.value))} className="slider-input" />
                       </div>
                       <div>
                         <label className="slider-label">التكبير</label>
                         <input type="range" min="0.1" max="3" step="0.01" value={currentSlide.bgScale || 1} onChange={(e) => updateSlide('bgScale', parseFloat(e.target.value))} className="slider-input" />
                       </div>
                    </div>
                  </div>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </div>

              {/* Logo Selector */}
              <div className="upload-section">
                <label className="input-label">الشعار</label>
                <div className="theme-grid">
                  {LOGO_OPTIONS.map((logo) => (
                    <button
                      key={logo.id}
                      onClick={() => updateSlide('logo', currentSlide?.logo === logo.src ? undefined : logo.src)}
                      className={`theme-btn ${currentSlide?.logo === logo.src ? 'active' : 'default'}`}
                    >
                      <div className="theme-preview flex items-center justify-center bg-zinc-900">
                        <img src={logo.src} alt={logo.name} className="max-h-8 max-w-[80%] object-contain" />
                      </div>
                      <span className="theme-name">{logo.name}</span>
                    </button>
                  ))}
                </div>
                {currentSlide?.logo && (
                  <button
                    onClick={() => updateSlide('logo', undefined)}
                    className="btn btn-danger w-full mt-3"
                  >
                    <X className="w-4 h-4" />
                    إزالة الشعار
                  </button>
                )}
              </div>
            </div>
          )}

          {/* THEME TAB */}
          {activeTab === 'theme' && (
            <div className="fade-in">
              <label className="input-label">قوالب الألوان</label>
              <div className="theme-grid">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => setCurrentTheme(theme)}
                    className={`theme-btn ${currentTheme.id === theme.id ? 'active' : 'default'}`}
                  >
                    <div className={`theme-preview bg-gradient-to-br ${theme.bgGradient}`} />
                    <span className="theme-name">{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* CSS TAB */}
          {activeTab === 'css' && (
            <div className="fade-in css-editor">
              <label className="input-label">Custom CSS</label>
              <textarea
                value={customCss}
                onChange={(e) => setCustomCss(e.target.value)}
                placeholder=".slide-title { font-size: 4rem !important; }"
                spellCheck={false}
              />
            </div>
          )}

        </div>

        {/* Slide Controls Bottom */}
        <div className="slide-controls">
          <div className="flex gap-2">
            <button
              onClick={() => {
                const newSlide: Slide = { ...currentSlide, id: Date.now().toString() };
                setSlides([...slides, newSlide]);
                setCurrentSlideIndex(slides.length);
              }}
              className="btn btn-secondary"
            >
              <Plus className="w-4 h-4" />
              إضافة مشهد
            </button>
            <button
              onClick={() => {
                if (slides.length <= 1) return;
                const filtered = slides.filter((_, i) => i !== currentSlideIndex);
                setSlides(filtered);
                setCurrentSlideIndex(Math.max(0, currentSlideIndex - 1));
              }}
              className="btn btn-danger"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Preview Area */}
      <main className="preview-area">

        {customCss && <style>{customCss}</style>}

        {/* Header Actions */}
        <div className="preview-header">
          <div className="flex items-center gap-4">
            <div className="live-badge">
              <span className="live-indicator" />
              LIVE PREVIEW
            </div>
          </div>
          <button
            onClick={handleExport}
            disabled={status === AppStatus.EXPORTING}
            className="btn btn-export"
          >
            {status === AppStatus.EXPORTING ? 'جاري التصدير...' : (
              <>
                <Download className="w-5 h-5" />
                تحميل الصورة PNG
              </>
            )}
          </button>
        </div>

        {/* The Slide Canvas */}
        <div className={`slide-canvas-container ${aspectRatio === 'youtube' ? 'aspect-youtube' : 'aspect-square'}`}>

          {/* Navigation */}
          <button onClick={() => setCurrentSlideIndex(prev => Math.max(0, prev - 1))} className="nav-btn prev"><ChevronLeft className="w-8 h-8" /></button>
          <button onClick={() => setCurrentSlideIndex(prev => Math.min(slides.length - 1, prev + 1))} className="nav-btn next"><ChevronRight className="w-8 h-8" /></button>

          {/* Render Area */}
          <div
            ref={previewRef}
            className={`slide-canvas bg-gradient-to-br ${currentTheme.bgGradient}`}
            style={{ direction: 'rtl' }}
          >
            {/* Subtle Background Pattern */}
            <div className="bg-pattern" />

            {/* Background Image Layer */}
            {currentSlide?.backgroundImage && (
              <div
                className="slide-bg-layer"
                style={{
                  opacity: currentSlide.bgOpacity ?? 0.12,
                  transform: `scale(${currentSlide.bgScale ?? 1.05})`
                }}
              >
                <img src={currentSlide.backgroundImage} className="slide-bg-image" alt="Background" />
              </div>
            )}

            {/* Soft Gradient Orbs */}
            <div className="gradient-orb gradient-orb-1" style={{ backgroundColor: currentTheme.primaryColor }} />
            <div className="gradient-orb gradient-orb-2" style={{ backgroundColor: currentTheme.accentColor }} />

            {/* Branding Header */}
            <div className="branding-section">
              <div className="branding-card-modern">
                {currentSlide?.logo ? (
                  <img src={currentSlide.logo} alt="Logo" className="slide-logo-modern" />
                ) : (
                  <div className="branding-text-container-modern">
                    <div className="branding-title-modern">التاجر</div>
                    <div className="branding-subtitle-modern" style={{ color: currentTheme.primaryColor }}>Al-Tajer Digital</div>
                  </div>
                )}
              </div>
              {currentSlide?.category && (
                <div className="category-pill" style={{ backgroundColor: `${currentTheme.primaryColor}15`, color: currentTheme.primaryColor }}>
                  {currentSlide.category}
                </div>
              )}
            </div>

            {/* Content Body */}
            <div className="content-section-modern">
              <div className="title-wrapper">
                <div className="title-accent-line" style={{ backgroundColor: currentTheme.primaryColor }} />
                <h1 className="slide-title-modern">
                  {currentSlide?.title}
                </h1>
              </div>
              <div className="slide-subtitle-container-modern">
                 <p className="slide-subtitle-modern">
                   {currentSlide?.subtitle}
                 </p>
              </div>
              {currentSlide?.description && (
                <div className="description-pill">
                  <span className="description-text">{currentSlide.description}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="footer-section-modern">
              <div className="footer-card-modern">
                <div className="footer-info">
                   <div className="slide-counter-modern">
                      <span className="slide-counter-current" style={{ color: currentTheme.primaryColor }}>{String(currentSlideIndex + 1).padStart(2, '0')}</span>
                      <span className="slide-counter-separator-modern">من</span>
                      <span className="slide-counter-total-modern">{String(slides.length).padStart(2, '0')}</span>
                   </div>
                </div>
                <div className="footer-brand">
                  <span className="footer-brand-text">منصة التاجر الرقمية</span>
                </div>
              </div>
            </div>

            {/* Bottom Branding Bar */}
            <div className="footer-bar-modern">
              <div className="footer-bar-content">
                <span className="footer-bar-right-modern">tajer.digital</span>
                <div className="footer-bar-divider" style={{ backgroundColor: currentTheme.primaryColor }} />
                <span className="footer-bar-left-modern">© 2025 جميع الحقوق محفوظة</span>
              </div>
            </div>
          </div>
        </div>

        {/* Thumbnails Map */}
        <div className="thumbnails-container custom-scrollbar">
           {slides.map((s, idx) => (
             <button
               key={s.id}
               onClick={() => setCurrentSlideIndex(idx)}
               className={`thumbnail-btn ${aspectRatio === 'youtube' ? 'youtube' : 'square'} ${
                 idx === currentSlideIndex ? 'active' : 'default'
               }`}
             >
               <div className={`thumbnail-content bg-gradient-to-br ${currentTheme.bgGradient}`}>
                  <p className="thumbnail-title">{s.title}</p>
               </div>
             </button>
           ))}
        </div>
      </main>
    </div>
  );
};

export default App;
