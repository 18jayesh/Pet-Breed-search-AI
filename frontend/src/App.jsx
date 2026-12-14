import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { CmsPageOverlay, CmsProvider } from './context/CmsContext';
import { useCms } from './context/cmsStore';
import HomePage from './pages/HomePage';
import DogScannerPage from './pages/DogScannerPage';
import CatScannerPage from './pages/CatScannerPage';
import ToolsHubPage from './pages/ToolsHubPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import BlogsPage from './pages/BlogsPage';
import BlogDetailPage from './pages/BlogDetailPage';
import SitemapPage from './pages/SitemapPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import CatAgeCalculatorPage from './pages/tools/CatAgeCalculatorPage';
import CatCalorieCalculatorPage from './pages/tools/CatCalorieCalculatorPage';
import CatCoatColorCalculatorPage from './pages/tools/CatCoatColorCalculatorPage';
import CatSizeByBreedCalculatorPage from './pages/tools/CatSizeByBreedCalculatorPage';
import KittenGrowthCalculatorPage from './pages/tools/KittenGrowthCalculatorPage';
import CatBenadrylCalculatorPage from './pages/tools/CatBenadrylCalculatorPage';
import CatSurgeryCostCalculatorPage from './pages/tools/CatSurgeryCostCalculatorPage';
import DogAgeCalculatorPage from './pages/tools/DogAgeCalculatorPage';
import DogCoatColorCalculatorPage from './pages/tools/DogCoatColorCalculatorPage';
import DogCalorieCalculatorPage from './pages/tools/DogCalorieCalculatorPage';
import DogCostCalculatorPage from './pages/tools/DogCostCalculatorPage';
import DogBenadrylCalculatorPage from './pages/tools/DogBenadrylCalculatorPage';
import PuppyGrowthPredictorPage from './pages/tools/PuppyGrowthPredictorPage';
import DogSizeCalculatorPage from './pages/tools/DogSizeCalculatorPage';
import DogSurgeryCostCalculatorPage from './pages/tools/DogSurgeryCostCalculatorPage';
import { checkServerStatus } from './services/api';

const PAGE_COMPONENT_MAP = {
  home: HomePage,
  'ai-dog-breed-identifier': DogScannerPage,
  'ai-cat-breed-identifier': CatScannerPage,
  'tools-hub': ToolsHubPage,
  about: AboutPage,
  contact: ContactPage,
  blogs: BlogsPage,
  sitemap: SitemapPage,
  'cat-age-calculator': CatAgeCalculatorPage,
  'cat-calorie-calculator': CatCalorieCalculatorPage,
  'cat-coat-color-calculator': CatCoatColorCalculatorPage,
  'cat-size-by-breed-calculator': CatSizeByBreedCalculatorPage,
  'kitten-growth-calculator': KittenGrowthCalculatorPage,
  'cat-benadryl-dosage-calculator': CatBenadrylCalculatorPage,
  'cat-surgery-cost-calculator': CatSurgeryCostCalculatorPage,
  'dog-age-calculator': DogAgeCalculatorPage,
  'dog-calorie-calculator': DogCalorieCalculatorPage,
  'dog-coat-color-calculator': DogCoatColorCalculatorPage,
  'dog-size-calculator': DogSizeCalculatorPage,
  'puppy-growth-predictor': PuppyGrowthPredictorPage,
  'dog-benadryl-dosage-calculator': DogBenadrylCalculatorPage,
  'dog-surgery-cost-calculator': DogSurgeryCostCalculatorPage,
};

function DynamicSlugResolver() {
  const location = useLocation();
  const { pages, loading } = useCms();

  if (loading) return null;

  const cleanSlug = location.pathname.replace(/^\/+|\/+$/g, '');
  const matched = pages.find(
    (p) => p.slug && (p.slug === cleanSlug || `tools/${p.slug}` === cleanSlug)
  );
  const Component = matched ? PAGE_COMPONENT_MAP[matched.page_key] : null;
  if (Component) return <Component />;
  return <Navigate to="/" replace />;
}

function AppLayout() {
  const [serverHealth, setServerHealth] = useState(null);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    checkServerStatus().then(setServerHealth);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-themeDark-900 text-slate-100 font-sans">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#0f172a',
            color: '#f8fafc',
            border: '1px solid #334155',
            borderRadius: '14px',
            fontSize: '14px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
            fontWeight: '600',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#022c22',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#450a0a',
            },
          },
        }}
      />

      {serverHealth?.status !== 'offline' && serverHealth?.geminiConfigured === false && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 text-amber-200 px-4 py-2.5 text-xs sm:text-sm text-center flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>
            <strong>Setup Notice:</strong> Add your Google AI Studio key as <code>GEMINI_API_KEY</code> in{' '}
            <code>backend/.env</code> to enable breed analysis.
          </span>
        </div>
      )}

      {!isAdminRoute && <Navbar />}

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ai-dog-breed-identifier" element={<DogScannerPage />} />
          <Route path="/ai-cat-breed-identifier" element={<CatScannerPage />} />
          <Route path="/tools" element={<ToolsHubPage />} />

          {/* Resources */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/blogs" element={<BlogsPage />} />
          <Route path="/blogs/:slug" element={<BlogDetailPage />} />
          <Route path="/sitemap" element={<SitemapPage />} />

          {/* Single-Role Admin CMS */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />

          {/* Cat Tools */}
          <Route path="/tools/cat-age-calculator" element={<CatAgeCalculatorPage />} />
          <Route path="/tools/cat-calorie-calculator" element={<CatCalorieCalculatorPage />} />
          <Route path="/tools/cat-coat-color-calculator" element={<CatCoatColorCalculatorPage />} />
          <Route path="/tools/cat-size-by-breed-calculator" element={<CatSizeByBreedCalculatorPage />} />
          <Route path="/tools/kitten-growth-calculator" element={<KittenGrowthCalculatorPage />} />
          <Route path="/tools/cat-benadryl-dosage-calculator" element={<CatBenadrylCalculatorPage />} />
          <Route path="/tools/cat-surgery-cost-calculator" element={<CatSurgeryCostCalculatorPage />} />

          {/* Dog Tools */}
          <Route path="/tools/dog-age-calculator" element={<DogAgeCalculatorPage />} />
          <Route path="/tools/dog-coat-color-calculator" element={<DogCoatColorCalculatorPage />} />
          <Route path="/tools/dog-calorie-calculator" element={<DogCalorieCalculatorPage />} />
          <Route path="/tools/dog-cost-calculator" element={<DogCostCalculatorPage />} />
          <Route path="/tools/dog-benadryl-dosage-calculator" element={<DogBenadrylCalculatorPage />} />
          <Route path="/tools/puppy-growth-predictor" element={<PuppyGrowthPredictorPage />} />
          <Route path="/tools/dog-size-calculator" element={<DogSizeCalculatorPage />} />
          <Route path="/tools/dog-surgery-cost-calculator" element={<DogSurgeryCostCalculatorPage />} />

          {/* Admin-customized slug fallback */}
          <Route path="*" element={<DynamicSlugResolver />} />
        </Routes>
      </main>

      <CmsPageOverlay />
      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CmsProvider>
        <AppLayout />
      </CmsProvider>
    </BrowserRouter>
  );
}
