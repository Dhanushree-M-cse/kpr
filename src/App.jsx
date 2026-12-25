import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/useApp';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import MobileNav from './components/layout/MobileNav';
import CartDrawer from './components/menu/CartDrawer';
import BiteBot from './components/chat/BiteBot';
import ToastContainer from './components/common/ToastContainer';

import OverviewPage from './pages/OverviewPage';
import MenuPage from './pages/MenuPage';
import LiveQueuePage from './pages/LiveQueuePage';
import OrderTrackerPage from './pages/OrderTrackerPage';
import StaffDashboardPage from './pages/StaffDashboardPage';
import NotificationsPage from './pages/NotificationsPage';

function AppContent() {
  const { activeTab } = useApp();
  const [isCartOpen, setIsCartOpen] = useState(false);

  const renderActivePage = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewPage onOpenCart={() => setIsCartOpen(true)} />;
      case 'menu':
        return <MenuPage onOpenCart={() => setIsCartOpen(true)} />;
      case 'live-queue':
        return <LiveQueuePage />;
      case 'my-orders':
        return <OrderTrackerPage onOpenCart={() => setIsCartOpen(true)} />;
      case 'staff':
        return <StaffDashboardPage />;
      case 'notifications':
        return <NotificationsPage />;
      default:
        return <OverviewPage onOpenCart={() => setIsCartOpen(true)} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F7F8F5] text-[#14251F] relative">
      {/* Desktop Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onOpenCart={() => setIsCartOpen(true)} />

        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-7xl mx-auto w-full">
          {renderActivePage()}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />

      {/* Slide-over Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Floating AI Chatbot Assistant */}
      <BiteBot />

      {/* Live Toast Notifications */}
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
