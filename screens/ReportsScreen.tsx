import React, { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { OrderType, OrderStatus } from '../types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const ChartCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-xl font-semibold text-gray-700 mb-6">{title}</h2>
      <div style={{ width: '100%', height: 300 }}>
        {children}
      </div>
    </div>
);

const CompletedOrdersReport: React.FC = () => {
    const { orders, clients, models } = useData();
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const completedOrders = useMemo(() => {
        return orders.filter(order => {
            const isCompleted = order.status === OrderStatus.Delivered || order.status === OrderStatus.Ready;
            if (!isCompleted) return false;

            const orderDate = new Date(order.creationDate);
            if (startDate && new Date(startDate) > orderDate) return false;
            if (endDate && new Date(endDate) < orderDate) return false;
            
            return true;
        });
    }, [orders, startDate, endDate]);

    const handleExport = () => {
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "№ заказа,Клиент,Дата создания,Дедлайн,Общее время печати (мин),Кол-во изделий,Статус\r\n";
        
        completedOrders.forEach(order => {
            const clientName = clients.find(c => c.id === order.clientId)?.name || '';
            const totalTime = models.filter(m => order.modelIds.includes(m.id)).reduce((acc, m) => acc + m.printTime, 0);
            const row = [
                order.id.toUpperCase(),
                `"${clientName.replace(/"/g, '""')}"`,
                new Date(order.creationDate).toLocaleDateString('ru-RU'),
                new Date(order.deadline).toLocaleDateString('ru-RU'),
                totalTime,
                order.modelIds.length,
                order.status
            ].join(',');
            csvContent += row + "\r\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "completed_orders_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-md col-span-1 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
                <h2 className="text-xl font-semibold text-gray-700">Выполненные заказы</h2>
                <div className="flex items-center gap-4">
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="px-3 py-1 border rounded-lg text-sm"/>
                    <span className="text-gray-500">-</span>
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="px-3 py-1 border rounded-lg text-sm"/>
                    <button onClick={handleExport} className="px-4 py-2 text-sm bg-brand-green text-white rounded-lg hover:bg-green-700">Экспорт в CSV</button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50">
                        <tr>
                             {['№ заказа', 'Клиент', 'Дата создания', 'Время печати (мин)', 'Кол-во изделий', 'Статус'].map(header => (
                                <th key={header} className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider">{header}</th>
                             ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {completedOrders.map(order => {
                             const client = clients.find(c => c.id === order.clientId);
                             const totalTime = models.filter(m => order.modelIds.includes(m.id)).reduce((acc, m) => acc + m.printTime, 0);
                             return (
                                <tr key={order.id} className="hover:bg-gray-50 text-sm">
                                    <td className="p-3 font-mono text-brand-blue">{order.id.toUpperCase()}</td>
                                    <td className="p-3">{client?.name}</td>
                                    <td className="p-3">{new Date(order.creationDate).toLocaleDateString('ru-RU')}</td>
                                    <td className="p-3 text-right">{totalTime}</td>
                                    <td className="p-3 text-center">{order.modelIds.length}</td>
                                    <td className="p-3">{order.status}</td>
                                </tr>
                             );
                        })}
                    </tbody>
                </table>
                 {completedOrders.length === 0 && <p className="text-center text-gray-500 py-8">Нет данных для выбранного периода.</p>}
            </div>
        </div>
    );
};


const ReportsScreen: React.FC = () => {
  const { orders, printers, jobs, materials } = useData();

  const materialUsageData = useMemo(() => {
    return materials.map(material => {
      const consumption = jobs
        .filter(job => {
            const order = orders.find(o => o.id === job.orderId);
            return order?.material.includes(material.name);
        })
        .reduce((sum, job) => sum + job.materialConsumption, 0);
      return { name: `${material.name} (${material.color})`, Расход: consumption };
    }).filter(d => d.Расход > 0);
  }, [materials, jobs, orders]);

  const orderTypeData = useMemo(() => {
    const internalCount = orders.filter(o => o.orderType === OrderType.Internal).length;
    const externalCount = orders.filter(o => o.orderType === OrderType.External).length;
    return [
      { name: 'Внутренние', value: internalCount },
      { name: 'Внешние', value: externalCount },
    ];
  }, [orders]);

  const printerLoadData = useMemo(() => {
    return printers.map(printer => {
      const totalTime = jobs
        .filter(job => job.printerId === printer.id)
        .reduce((sum, job) => {
          const duration = (new Date(job.endTime).getTime() - new Date(job.startTime).getTime()) / (1000 * 60 * 60); // hours
          return sum + duration;
        }, 0);
      return { name: printer.name, 'Время печати (ч)': parseFloat(totalTime.toFixed(1)) };
    });
  }, [printers, jobs]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">Отчёты</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard title="Нагрузка принтеров">
          <ResponsiveContainer>
            <BarChart data={printerLoadData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Время печати (ч)" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Расход материалов (грамм)">
           <ResponsiveContainer>
            <BarChart data={materialUsageData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={150} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Расход" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        
        <ChartCard title="Типы заказов">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={orderTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {orderTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <CompletedOrdersReport />

      </div>
    </div>
  );
};

export default ReportsScreen;