import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import ThemeToggle from './components/ThemeToggle';
import Navigation from './components/Navigation';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import OAuthCallback from './pages/OAuthCallback';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Income from './pages/Income';
import Budgets from './pages/Budgets';
import Categories from './pages/Categories';
import Accounts from './pages/Accounts';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import './styles/global.css';
import './App.css';

function Layout() {
  return (
    <div className="app">
      <Navigation />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

function PublicLayout({ children }) {
  return (
    <>
      <ThemeToggle />
      {children}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/landing" element={<PublicLayout><Landing /></PublicLayout>} />
            <Route path="/auth/signin" element={<PublicLayout><Auth mode="signin" /></PublicLayout>} />
            <Route path="/auth/signup" element={<PublicLayout><Auth mode="signup" /></PublicLayout>} />
            <Route path="/auth/forgot" element={<PublicLayout><Auth mode="forgot" /></PublicLayout>} />
            <Route path="/auth/callback" element={<OAuthCallback />} />
            
            <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/income" element={<Income />} />
              <Route path="/budgets" element={<Budgets />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/accounts" element={<Accounts />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
