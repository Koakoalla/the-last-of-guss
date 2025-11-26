import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { RoundsPage } from './pages/RoundsPage';
import { RoundPage } from './pages/RoundPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/rounds"
            element={
              <ProtectedRoute>
                <RoundsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/rounds/:id"
            element={
              <ProtectedRoute>
                <RoundPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/rounds" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
