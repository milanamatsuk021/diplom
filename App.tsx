import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import DashboardScreen from './screens/DashboardScreen';
import OrdersScreen from './screens/OrdersScreen';
import ModelsScreen from './screens/ModelsScreen';
import PrintersScreen from './screens/PrintersScreen';
import MaterialsScreen from './screens/MaterialsScreen';
import ReportsScreen from './screens/ReportsScreen';
import CalculatorScreen from './screens/CalculatorScreen';
import { DataProvider } from './context/DataContext';
import { MenuIcon, XIcon } from './components/Icons';

type Screen = 'dashboard' | 'orders' | 'models' | 'printers' | 'materials' | 'reports' | 'calculator';

const App: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'orders':
        return <OrdersScreen />;
      case 'models':
        return <ModelsScreen />;
      case 'printers':
        return <PrintersScreen />;
      case 'materials':
        return <MaterialsScreen />;
      case 'reports':
        return <ReportsScreen />;
      case 'calculator':
        return <CalculatorScreen />;
      default:
        return <DashboardScreen />;
    }
  };
  
  const handleSetScreen = useCallback((screen: Screen) => {
    setActiveScreen(screen);
    setSidebarOpen(false);
  }, []);

  return (
    <DataProvider>
      <div className="bg-gray-100 min-h-screen text-gray-800 flex">
        <div 
          className={`fixed inset-0 z-30 bg-black bg-opacity-50 transition-opacity lg:hidden ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={() => setSidebarOpen(false)}
        ></div>
        <Sidebar activeScreen={activeScreen} setActiveScreen={handleSetScreen} isOpen={isSidebarOpen} setOpen={setSidebarOpen} />
        <div className="flex-1 flex flex-col lg:ml-64">
          <header className="bg-white shadow-sm p-4 flex items-center justify-between lg:hidden">
            <h1 className="text-xl font-bold text-gray-700">3D Print Planner</h1>
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="text-gray-600">
              {isSidebarOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
            </button>
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {renderScreen()}
          </main>
        </div>
      </div>
    </DataProvider>
  );
};

export default App;