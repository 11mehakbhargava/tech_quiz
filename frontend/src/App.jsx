import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/authContext';
import Navbar from './components/navbar';
import ProtectedRoute from './components/protectedRoute';
import HomePage from './pages/homePage';
import LoginPage from './pages/loginPage';
import RegisterPage from './pages/registerPage';
import QuizzesPage from './pages/quizzesPage';
import ResourcesPage from './pages/resourcesPage';
import JobsBoardPage from './pages/jobsBoardPage';
import TakeQuizPage from './pages/takeQuizPage';
import ResultDetailPage from './pages/resultDetailPage';
import ApplicationsPage from './pages/applicationsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/practice" element={<QuizzesPage mode="practice" />} />
          <Route path="/assessments" element={<QuizzesPage mode="assessment" />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/jobs" element={<JobsBoardPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/quiz/:id"
            element={
              <ProtectedRoute>
                <TakeQuizPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/results/:id"
            element={
              <ProtectedRoute>
                <ResultDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <ApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}