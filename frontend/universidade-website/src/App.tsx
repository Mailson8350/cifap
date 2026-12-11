import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

// Layouts
import Layout from './components/Layout';
import AdminLayout from './components/admin/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Páginas Públicas
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import AdmissionsPage from './pages/public/AdmissionsPage';
import NewsEventsPage from './pages/public/NewsEventsPage';
import NewsPage from './pages/public/NewsPage';
import EventsPage from './pages/public/EventsPage';
import CoursesPage from './pages/public/CoursesPage';
// CourseDetailPage está definido dentro de CoursesPage.tsx
import GalleryPage from './pages/public/GalleryPage';
import TestimonialsPage from './pages/public/TestimonialsPage';
import ContactPage from './pages/public/ContactPage';
import BoletimPage from './pages/public/BoletimPage';
import PrivacyPage from './pages/public/PrivacyPage';
import TermsPage from './pages/public/TermsPage';
import AccessibilityPage from './pages/public/AccessibilityPage';

// Páginas de Candidatura
import ApplicationPage from './pages/public/ApplicationPage';
import ApplicationStatusPage from './pages/public/ApplicationStatusPage';

// Páginas Administrativas
import LoginPage from './pages/admin/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import NewsAdminPage from './pages/admin/NewsPage';
import EventsAdminPage from './pages/admin/EventsPage';
import EventFormPage from './pages/admin/EventFormPage';
import CoursesAdminPage from './pages/admin/CoursesPage';
import ApplicationsPage from './pages/admin/ApplicationsPage';
import ApplicationDetailPage from './pages/admin/ApplicationDetailPage';
import SettingsPage from './pages/admin/SettingsPage';
import ProfilePage from './pages/admin/ProfilePage';
import TestimonialsAdminPage from './pages/admin/TestimonialsPage';
import GalleryAdminPage from './pages/admin/GalleryPage';
import ContactAdminPage from './pages/admin/ContactPage';
import BoletinsPage from './pages/admin/BoletinsPage';
import InstitutionalInfoPage from './pages/admin/InstitutionalInfoPage';
import InstitutionsPage from './pages/admin/InstitutionsPage';
import SuperDashboardPage from './pages/admin/SuperDashboardPage';
import SuperRoute from './components/SuperRoute';
import SuperSettingsPage from './pages/admin/SuperSettingsPage';
import SuperLoginPage from './pages/admin/SuperLoginPage';
import SuperSecurityPage from './pages/admin/SuperSecurityPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Rotas Públicas */}
          <Route path="/" element={<Layout><HomePage /></Layout>} />
          <Route path="/sobre" element={<Layout><AboutPage /></Layout>} />
          <Route path="/admissoes" element={<Layout><AdmissionsPage /></Layout>} />
          <Route path="/noticias" element={<Layout><NewsPage /></Layout>} />
          <Route path="/noticias/:id" element={<Layout><NewsPage /></Layout>} />
          <Route path="/eventos" element={<Layout><EventsPage /></Layout>} />
          <Route path="/eventos/:id" element={<Layout><EventsPage /></Layout>} />
          <Route path="/cursos" element={<Layout><CoursesPage /></Layout>} />
          <Route path="/cursos/:id" element={<Layout><CoursesPage /></Layout>} />
          <Route path="/galeria" element={<Layout><GalleryPage /></Layout>} />
          <Route path="/testemunhos" element={<Layout><TestimonialsPage /></Layout>} />
          <Route path="/contacto" element={<Layout><ContactPage /></Layout>} />
          <Route path="/boletim" element={<Layout><BoletimPage /></Layout>} />
          <Route path="/privacidade" element={<Layout><PrivacyPage /></Layout>} />
          <Route path="/termos" element={<Layout><TermsPage /></Layout>} />
          <Route path="/acessibilidade" element={<Layout><AccessibilityPage /></Layout>} />
          
          {/* Rotas de Candidatura */}
          <Route path="/candidatura" element={<Layout><ApplicationPage /></Layout>} />
          <Route path="/candidatura/status" element={<Layout><ApplicationStatusPage /></Layout>} />
          
          {/* Rotas Administrativas - Sem proteção */}
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/super/login" element={<SuperLoginPage />} />
          
          {/* Rotas Administrativas - Com proteção */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute>
              <AdminLayout><DashboardPage /></AdminLayout>
            </ProtectedRoute>
          } />
          
          {/* Rotas de Notícias */}
          <Route path="/admin/noticias" element={
            <ProtectedRoute>
              <AdminLayout><NewsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/noticias/nova" element={
            <ProtectedRoute>
              <AdminLayout><NewsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/noticias/edit/:id" element={
            <ProtectedRoute>
              <AdminLayout><NewsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/noticias/:id" element={
            <ProtectedRoute>
              <AdminLayout><NewsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          
          {/* Rotas de Eventos */}
          <Route path="/admin/eventos" element={
            <ProtectedRoute>
              <AdminLayout><EventsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/eventos/novo" element={
            <ProtectedRoute>
              <AdminLayout><EventFormPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/eventos/edit/:id" element={
            <ProtectedRoute>
              <AdminLayout><EventFormPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/eventos/view/:id" element={
            <ProtectedRoute>
              <AdminLayout><EventsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/eventos/:id" element={
            <ProtectedRoute>
              <AdminLayout><EventsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          
          {/* Rotas de Cursos */}
          <Route path="/admin/cursos" element={
            <ProtectedRoute>
              <AdminLayout><CoursesAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/cursos/novo" element={
            <ProtectedRoute>
              <AdminLayout><CoursesAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/cursos/edit/:id" element={
            <ProtectedRoute>
              <AdminLayout><CoursesAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/cursos/view/:id" element={
            <ProtectedRoute>
              <AdminLayout><CoursesAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/cursos/:id" element={
            <ProtectedRoute>
              <AdminLayout><CoursesAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          
          {/* Rotas de Candidaturas */}
          <Route path="/admin/candidaturas" element={
            <ProtectedRoute>
              <AdminLayout><ApplicationsPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/candidaturas/nova" element={
            <ProtectedRoute>
              <AdminLayout><ApplicationsPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/candidaturas/:id" element={
            <ProtectedRoute>
              <AdminLayout><ApplicationDetailPage /></AdminLayout>
            </ProtectedRoute>
          } />
          
          {/* Rotas de Configurações */}
          <Route path="/admin/configuracoes" element={
            <ProtectedRoute>
              <AdminLayout><SettingsPage /></AdminLayout>
            </ProtectedRoute>
          } />

          {/* Rotas de Instituições (somente superadmin no backend) */}
          <Route path="/super" element={
            <SuperRoute>
              <SuperDashboardPage />
            </SuperRoute>
          } />
          <Route path="/super/instituicoes" element={
            <SuperRoute>
              <InstitutionsPage />
            </SuperRoute>
          } />
          <Route path="/super/seguranca" element={
            <SuperRoute>
              <SuperSecurityPage />
            </SuperRoute>
          } />
          <Route path="/super/configuracoes" element={
            <SuperRoute>
              <SuperSettingsPage />
            </SuperRoute>
          } />

          {/* Rotas de Perfil */}
          <Route path="/admin/perfil" element={
            <ProtectedRoute>
              <AdminLayout><ProfilePage /></AdminLayout>
            </ProtectedRoute>
          } />

          {/* Rotas de Testemunhos */}
          <Route path="/admin/testemunhos" element={
            <ProtectedRoute>
              <AdminLayout><TestimonialsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/testemunhos/novo" element={
            <ProtectedRoute>
              <AdminLayout><TestimonialsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/testemunhos/edit/:id" element={
            <ProtectedRoute>
              <AdminLayout><TestimonialsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/testemunhos/:id" element={
            <ProtectedRoute>
              <AdminLayout><TestimonialsAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />

          {/* Rotas de Galeria */}
          <Route path="/admin/galeria" element={
            <ProtectedRoute>
              <AdminLayout><GalleryAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/galeria/nova" element={
            <ProtectedRoute>
              <AdminLayout><GalleryAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/galeria/edit/:id" element={
            <ProtectedRoute>
              <AdminLayout><GalleryAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/galeria/:id" element={
            <ProtectedRoute>
              <AdminLayout><GalleryAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />

          {/* Rotas de Contacto */}
          <Route path="/admin/contacto" element={
            <ProtectedRoute>
              <AdminLayout><ContactAdminPage /></AdminLayout>
            </ProtectedRoute>
          } />

          {/* Rotas de Boletins */}
          <Route path="/admin/boletins" element={
            <ProtectedRoute>
              <AdminLayout><BoletinsPage /></AdminLayout>
            </ProtectedRoute>
          } />

          {/* Rotas de Informações Institucionais */}
          <Route path="/admin/informacoes-institucionais" element={
            <ProtectedRoute>
              <AdminLayout><InstitutionalInfoPage /></AdminLayout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
