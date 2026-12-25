import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/useApp';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import MobileNav from './components/layout/MobileNav';
import CartDrawer from './components/menu/CartDrawer';
import BiteBot from './components/chat/BiteBot';
import ToastContainer from './components/common/ToastContainer';

import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import OverviewPage from './pages/OverviewPage';
import MenuPage from './pages/MenuPage';
import LiveQueuePage from './pages/LiveQueuePage';
import OrderTrackerPage from './pages/OrderTrackerPage';
import StaffDashboardPage from './pages/StaffDashboardPage';
import NotificationsPage from './pages/NotificationsPage';

function AppContent() {
  const { isAuthenticated, activeRole, activeTab, authView, setAuthView } = useApp();
  const [isCartOpen, setIsCartOpen] = useState(false);

  if (!isAuthenticated) {
    if (authView === 'login' || authView === 'register') {
      return (
        <>
          <AuthPage
            key={authView}
            initialMode={authView}
            onBack={() => setAuthView(null)}
          />
          <ToastContainer />
        </>
      );
    }

    return (
      <>
        <LandingPage onOpenAuth={(mode) => setAuthView(mode)} />
        <ToastContainer />
      </>
    );
  }

  const renderActivePage = () => {
    if (activeRole === 'staff') {
      switch (activeTab) {
        case 'staff':
          return <StaffDashboardPage />;
        case 'live-queue':
          return <LiveQueuePage />;
        case 'notifications':
          return <NotificationsPage />;
        default:
          return <StaffDashboardPage />;
      }
    }

    switch (activeTab) {
      case 'overview':
        return <OverviewPage onOpenCart={() => setIsCartOpen(true)} />;
      case 'menu':
        return <MenuPage onOpenCart={() => setIsCartOpen(true)} />;
      case 'live-queue':
        return <LiveQueuePage />;
      case 'my-orders':
        return <OrderTrackerPage onOpenCart={() => setIsCartOpen(true)} />;
      case 'notifications':
        return <NotificationsPage />;
      default:
        return <OverviewPage onOpenCart={() => setIsCartOpen(true)} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F6F7F4] text-slate-900">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onOpenCart={() => setIsCartOpen(true)} />

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 pb-28 md:pb-10 max-w-6xl mx-auto w-full">
          {renderActivePage()}
        </main>
      </div>

      <MobileNav />

      {activeRole === 'student' && (
        <>
          <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
          <BiteBot />
        </>
      )}

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
