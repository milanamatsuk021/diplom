import React from 'react';
import { DashboardIcon, OrdersIcon, ModelsIcon, PrintersIcon, MaterialsIcon, ReportsIcon, CalculatorIcon, XIcon, ModelsIcon as LogoIcon } from './Icons';

type Screen = 'dashboard' | 'orders' | 'models' | 'printers' | 'materials' | 'reports' | 'calculator';

interface SidebarProps {
  activeScreen: Screen;
  setActiveScreen: (screen: Screen) => void;
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Дашборд', icon: DashboardIcon },
  { id: 'orders', label: 'Заказы', icon: OrdersIcon },
  { id: 'models', label: '3D Модели', icon: ModelsIcon },
  { id: 'printers', label: 'Очередь печати', icon: PrintersIcon },
  { id: 'materials', label: 'Склад материалов', icon: MaterialsIcon },
  { id: 'calculator', label: 'Калькулятор', icon: CalculatorIcon },
  { id: 'reports', label: 'Отчёты', icon: ReportsIcon },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeScreen, setActiveScreen, isOpen, setOpen }) => {
  const baseItemClass = "flex items-center px-4 py-3 text-gray-200 hover:bg-gray-700 rounded-lg transition-colors duration-200";
  const activeItemClass = "bg-brand-blue text-white shadow-lg";

  return (
    <aside className={`fixed top-0 left-0 h-full bg-gray-800 text-white w-64 p-4 flex flex-col z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <LogoIcon className="h-8 w-8 text-brand-blue" />
          <span className="text-xl font-bold">3D Planner</span>
        </div>
        <button onClick={() => setOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
          <XIcon className="h-6 w-6"/>
        </button>
      </div>
      <nav className="flex flex-col space-y-2">
        {navItems.map(item => (
          <a
            key={item.id}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setActiveScreen(item.id as Screen);
            }}
            className={`${baseItemClass} ${activeScreen === item.id ? activeItemClass : ''}`}
          >
            <item.icon className="h-5 w-5 mr-3" />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
      <div className="mt-auto text-center text-gray-500 text-sm">
        <p>&copy; 2023 Acme Prints Inc.</p>
      </div>
    </aside>
  );
};