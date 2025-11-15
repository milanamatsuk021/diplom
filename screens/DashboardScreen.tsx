
import React from 'react';
import { useData } from '../context/DataContext';
import { OrderStatus } from '../types';
import { ClockIcon, OrdersIcon, PrintersIcon, MaterialsIcon } from '../components/Icons';
import { STATUS_COLORS } from '../constants';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-md flex items-center justify-between transition-transform hover:scale-105">
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
    <div className={`p-3 rounded-full ${color}`}>
      <Icon className="h-7 w-7 text-white" />
    </div>
  </div>
);

const DashboardScreen: React.FC = () => {
  const { orders, printers, materials } = useData();

  const orderStats = {
    new: orders.filter(o => o.status === OrderStatus.New).length,
    printing: orders.filter(o => o.status === OrderStatus.Printing).length,
    ready: orders.filter(o => o.status === OrderStatus.Ready).length,
    overdue: orders.filter(o => new Date(o.deadline) < new Date() && o.status !== OrderStatus.Delivered && o.status !== OrderStatus.Cancelled).length,
  };

  const overdueOrders = orders
    .filter(o => new Date(o.deadline) < new Date() && o.status !== OrderStatus.Delivered && o.status !== OrderStatus.Cancelled)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">Дашборд</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Новые заказы" value={orderStats.new} icon={OrdersIcon} color="bg-brand-blue" />
        <StatCard title="В печати" value={orderStats.printing} icon={PrintersIcon} color="bg-brand-purple" />
        <StatCard title="Готовы к выдаче" value={orderStats.ready} icon={MaterialsIcon} color="bg-brand-green" />
        <StatCard title="Просрочены" value={orderStats.overdue} icon={ClockIcon} color="bg-brand-red" />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
          <ClockIcon className="h-6 w-6 mr-2 text-brand-red" />
          Просроченные заказы
        </h2>
        {overdueOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="p-3 font-semibold text-sm">№ заказа</th>
                  <th className="p-3 font-semibold text-sm">Клиент</th>
                  <th className="p-3 font-semibold text-sm">Дедлайн</th>
                  <th className="p-3 font-semibold text-sm">Статус</th>
                  <th className="p-3 font-semibold text-sm">Ответственный</th>
                </tr>
              </thead>
              <tbody>
                {overdueOrders.map(order => (
                  <tr key={order.id} className="border-b hover:bg-red-50">
                    <td className="p-3 font-mono text-sm text-brand-blue">{order.id.toUpperCase()}</td>
                    <td className="p-3">{useData().clients.find(c => c.id === order.clientId)?.name}</td>
                    <td className="p-3 text-red-600 font-medium">{new Date(order.deadline).toLocaleDateString('ru-RU')}</td>
                    <td className="p-3">
                       <span className={`px-2 py-1 text-xs font-semibold rounded-full ${STATUS_COLORS[order.status]}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-3">{order.operator}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">Просроченных заказов нет. Отличная работа!</p>
        )}
      </div>
    </div>
  );
};

export default DashboardScreen;
