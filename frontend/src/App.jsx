import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { I18nProvider } from './context/I18nContext';
import { LocationProvider } from './context/LocationContext';
import MainLayout from './layouts/MainLayout';
import { AdminRoute } from './components/ProtectedRoute';

// Route-based lazy loading & code splitting for fast mobile performance
const HomePage = lazy(() => import('./pages/HomePage'));
const GlobalDashboardPage = lazy(() => import('./pages/GlobalDashboardPage'));
const CarbonCalculatorPage = lazy(() => import('./pages/CarbonCalculatorPage'));
const GreenPlannerPage = lazy(() => import('./pages/GreenPlannerPage'));
const WorldGreenMapPage = lazy(() => import('./pages/WorldGreenMapPage'));
const ClimateEnvironmentPage = lazy(() => import('./pages/ClimateEnvironmentPage'));
const CommunityPage = lazy(() => import('./pages/CommunityPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));

function PageFallback() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white px-5 py-3 shadow-xs">
        <span className="h-3 w-3 animate-ping rounded-full bg-[#10B981]" />
        <span className="text-sm font-semibold text-[#14532D]">Loading GreenCity module...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <LocationProvider>
          <BrowserRouter>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/dashboard" element={<GlobalDashboardPage />} />
                  <Route path="/calculator" element={<CarbonCalculatorPage />} />
                  <Route path="/planner" element={<GreenPlannerPage />} />
                  <Route path="/map" element={<WorldGreenMapPage />} />
                  <Route path="/climate" element={<ClimateEnvironmentPage />} />
                  <Route path="/community" element={<CommunityPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <AdminDashboardPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="*"
                    element={
                      <div className="mx-auto max-w-xl px-4 py-20 text-center">
                        <h1 className="text-3xl font-extrabold text-[#14532D]">Page Not Found</h1>
                        <p className="mt-2 text-sm text-slate-600">
                          The requested GreenCity route does not exist.
                        </p>
                      </div>
                    }
                  />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </LocationProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
