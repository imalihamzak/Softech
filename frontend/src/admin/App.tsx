import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AdminLayout from './components/AdminLayout';
import { adminPath } from './lib/paths';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ServicesPage from './pages/ServicesPage';
import ServiceEditorPage from './pages/ServiceEditorPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectEditorPage from './pages/ProjectEditorPage';
import BlogsPage from './pages/BlogsPage';
import BlogEditorPage from './pages/BlogEditorPage';
import TeamPage from './pages/TeamPage';
import TeamMemberEditorPage from './pages/TeamMemberEditorPage';
import TestimonialsPage from './pages/TestimonialsPage';
import TestimonialEditorPage from './pages/TestimonialEditorPage';
import ContactsPage from './pages/ContactsPage';
import ApplicationsPage from './pages/ApplicationsPage';
import CareerPositionsPage from './pages/CareerPositionsPage';
import CareerPositionEditorPage from './pages/CareerPositionEditorPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" /></div>;
  if (!token) return <Navigate to={adminPath('/login')} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="services/new" element={<ServiceEditorPage />} />
        <Route path="services/:id/edit" element={<ServiceEditorPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/new" element={<ProjectEditorPage />} />
        <Route path="projects/:id/edit" element={<ProjectEditorPage />} />
        <Route path="blogs" element={<BlogsPage />} />
        <Route path="blogs/new" element={<BlogEditorPage />} />
        <Route path="blogs/:id/edit" element={<BlogEditorPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="team/new" element={<TeamMemberEditorPage />} />
        <Route path="team/:id/edit" element={<TeamMemberEditorPage />} />
        <Route path="testimonials" element={<TestimonialsPage />} />
        <Route path="testimonials/new" element={<TestimonialEditorPage />} />
        <Route path="testimonials/:id/edit" element={<TestimonialEditorPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="applications" element={<ApplicationsPage />} />
        <Route path="career-positions" element={<CareerPositionsPage />} />
        <Route path="career-positions/new" element={<CareerPositionEditorPage />} />
        <Route path="career-positions/:id/edit" element={<CareerPositionEditorPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to={adminPath('/')} replace />} />
    </Routes>
  );
}
