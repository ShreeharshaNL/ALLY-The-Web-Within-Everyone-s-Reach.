import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { GlobalBackground } from './components/GlobalBackground';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';
import { DashboardLayout } from './pages/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { AccessibilityPage } from './pages/AccessibilityPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SessionsPage } from './pages/SessionsPage';
import { CitizenPortalDemoPage } from './pages/CitizenPortalDemoPage';
import { FloatingAllyChatbot } from './components/chat/FloatingAllyChatbot';
import { useAuth } from './context/AuthContext';

export const App: React.FC = () => {
  const { user, loading } = useAuth();

  return (
    <div className="relative flex flex-col min-h-screen">
      {/* Fixed, Stationary ALLY Logo Background for All Pages (Zero Movement) */}
      <GlobalBackground />

      {/* Main App Content on top of fixed background */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/demo" element={<CitizenPortalDemoPage />} />

            {/* Protected / Dashboard Routes */}
            <Route path="/" element={<DashboardLayout />}>
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="accessibility" element={<AccessibilityPage />} />
              <Route path="settings" element={<AccessibilityPage />} />
              <Route path="privacy" element={<PrivacyPage />} />
              <Route path="sessions" element={<SessionsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Footer />
      </div>

      {/* Floating Draggable ALLY Gemini AI Chatbot */}
      <FloatingAllyChatbot />
    </div>
  );
};
