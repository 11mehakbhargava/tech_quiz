import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/authContext';
import Navbar from './components/navbar';
import ProtectedRoute from './components/protectedRoute';
import LoginPage from './pages/loginPage';
import RegisterPage from './pages/registerPage';
import ResourcesAdminPage from './pages/resourcesAdminPage';
import AdminAnalyticsPage from './pages/adminAnalyticsPage';
import CategoriesPage from './pages/categoriesPage';
import QuizzesAdminPage from './pages/quizzesAdminPage';
import RecruiterJobsPage from './pages/recruiterJobsPage';
import RecruiterCandidatesPage from './pages/recruiterCandidatesPage';

function HomeRouter() {
  const { user } = useAuth();
  if (user?.role === 'admin') return <AdminAnalyticsPage />;
  return <RecruiterJobsPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomeRouter />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CategoriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quizzes"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <QuizzesAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resources"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ResourcesAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidates"
            element={
              <ProtectedRoute allowedRoles={['recruiter']}>
                <RecruiterCandidatesPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}