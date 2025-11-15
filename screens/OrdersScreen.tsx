import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import type { Order } from '../types';
import { STATUS_COLORS, PRIORITY_STYLES, operators } from '../constants';
import { PlusIcon, XIcon, ModelsIcon, ClockIcon, CalendarIcon, UserIcon } from '../components/Icons';
import { OrderStatus, OrderPriority, OrderType } from '../types';
import { Modal } from '../components/Modal';

// Default cost parameters from the calculator screen
const ELECTRICITY_COST_PER_HOUR = 8.8;
const AMORTIZATION_COST_PER_HOUR = 18.5;
const COST_PER_MINUTE = (ELECTRICITY_COST_PER_HOUR + AMORTIZATION_COST_PER_HOUR) / 60;


const CreateOrderModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { addOrder, clients, models, materials } = useData();
    const [formData, setFormData] = useState({
        clientId: '',
        orderType: OrderType.External,
        deadline: '',
        priority: OrderPriority.Medium,
        description: '',
        operator: operators[0],
    });
    const [selectedModelIds, setSelectedModelIds] = useState<string[]>([]);
    const [markup, setMarkup] = useState('100');
    
    const inputStyle = "mt-1 block w-full px-3 py-2 bg-gray-800 text-gray-200 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue sm:text-sm placeholder-gray-400";
    const selectStyle = "mt-1 block w-full pl-3 pr-10 py-2 bg-gray-800 text-gray-200 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue sm:text-sm";
    const textAreaStyle = "mt-1 block w-full px-3 py-2 bg-gray-800 text-gray-200 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue sm:text-sm placeholder-gray-400";

    const { costPrice, totalPrice } = useMemo(() => {
        if (selectedModelIds.length === 0) {
            return { costPrice: 0, totalPrice: 0 };
        }

        const calculatedCostPrice = selectedModelIds.reduce((total, modelId) => {
            const model = models.find(m => m.id === modelId);
            if (!model) return total;

            const timeCost = model.printTime * COST_PER_MINUTE;

            const materialCost = model.estimatedConsumption.reduce((acc, cons) => {
                const material = materials.find(m => m.id === cons.materialId);
                if (!material) return acc;
                const cost = (cons.amount / 1000) * material.price;
                return acc + cost;
            }, 0);
            
            return total + timeCost + materialCost;
        }, 0);

        const markupValue = parseFloat(markup) || 0;
        const calculatedTotalPrice = calculatedCostPrice * (1 + markupValue / 100);

        return { costPrice: calculatedCostPrice, totalPrice: calculatedTotalPrice };
    }, [selectedModelIds, markup, models, materials]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleModelToggle = (modelId: string) => {
        setSelectedModelIds(prev =>
            prev.includes(modelId)
                ? prev.filter(id => id !== modelId)
                : [...prev, modelId]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.clientId || !formData.deadline || selectedModelIds.length === 0) {
            alert('Пожалуйста, выберите клиента, дедлайн и хотя бы одну модель.');
            return;
        }

        const newOrder: Order = {
            id: `o${Date.now()}`,
            clientId: formData.clientId,
            orderType: formData.orderType,
            deadline: formData.deadline,
            priority: formData.priority,
            description: formData.description,
            material: 'Смешанный', // Placeholder, could be derived from models
            color: 'Смешанный',
            quality: '0.2 мм',
            operator: formData.operator,
            estimatedTime: models.filter(m => selectedModelIds.includes(m.id)).reduce((acc, m) => acc + m.printTime, 0),
            costPrice: parseFloat(costPrice.toFixed(2)),
            totalPrice: parseFloat(totalPrice.toFixed(2)),
            markup: parseFloat(markup) || 0,
            status: OrderStatus.New,
            creationDate: new Date().toISOString().split('T')[0],
            history: [{ date: new Date().toISOString(), user: formData.operator, action: 'Заказ создан' }],
            modelIds: selectedModelIds,
        };
        addOrder(newOrder);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Создать новый заказ">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="clientId" className="block text-sm font-medium text-gray-700">Клиент</label>
                        <select id="clientId" name="clientId" value={formData.clientId} onChange={handleChange} required className={selectStyle}>
                            <option value="" disabled>Выберите клиента</option>
                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="deadline" className="block text-sm font-medium text-gray-700">Дедлайн</label>
                        <input type="date" id="deadline" name="deadline" value={formData.deadline} onChange={handleChange} required className={inputStyle} style={{colorScheme: 'dark'}}/>
                    </div>
                     <div>
                        <label htmlFor="priority" className="block text-sm font-medium text-gray-700">Приоритет</label>
                        <select id="priority" name="priority" value={formData.priority} onChange={handleChange} className={selectStyle}>
                            {Object.values(OrderPriority).map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="operator" className="block text-sm font-medium text-gray-700">Ответственный</label>
                        <select id="operator" name="operator" value={formData.operator} onChange={handleChange} className={selectStyle}>
                           {operators.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>

                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Модели для заказа</label>
                        <div className="mt-2 space-y-2 max-h-40 overflow-y-auto p-2 border rounded-md bg-gray-50">
                            {models.length > 0 ? models.map(model => (
                                <div key={model.id} className="flex items-center">
                                    <input 
                                        id={`model-${model.id}`} 
                                        type="checkbox" 
                                        checked={selectedModelIds.includes(model.id)}
                                        onChange={() => handleModelToggle(model.id)}
                                        className="h-4 w-4 text-brand-blue border-gray-300 rounded focus:ring-brand-blue" />
                                    <label htmlFor={`model-${model.id}`} className="ml-3 min-w-0 flex-1 text-gray-700">{model.name} ({model.fileName})</label>
                                </div>
                            )) : <p className="text-sm text-gray-500">Нет доступных моделей.</p>}
                        </div>
                    </div>
                    
                    <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6 p-4 rounded-lg bg-blue-50">
                        <div>
                            <label className="block text-sm font-medium text-gray-600">Себестоимость</label>
                            <p className="mt-1 text-xl font-semibold text-gray-800">{costPrice.toFixed(2)} ₽</p>
                        </div>
                        <div>
                            <label htmlFor="markup" className="block text-sm font-medium text-gray-600">Наценка (%)</label>
                            <input 
                                type="number" 
                                id="markup" 
                                name="markup" 
                                value={markup} 
                                onChange={(e) => setMarkup(e.target.value.replace(/[^0-9.]/g, ''))}
                                className="mt-1 block w-full px-3 py-2 bg-white text-gray-800 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue sm:text-sm" 
                                placeholder="100" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600">Итоговая стоимость</label>
                            <p className="mt-1 text-xl font-bold text-brand-blue">{totalPrice.toFixed(2)} ₽</p>
                        </div>
                    </div>

                     <div className="col-span-1 md:col-span-2">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Краткое описание задачи</label>
                        <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={3} className={textAreaStyle} placeholder="Опишите детали заказа..."></textarea>
                    </div>
                </div>
                 <div className="pt-4 flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Отмена</button>
                    <button type="submit" className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-700">Создать заказ</button>
                </div>
            </form>
        </Modal>
    )
}

const OrderPanel: React.FC<{ order: Order | null; onClose: () => void; }> = ({ order, onClose }) => {
    const { clients, models, deleteOrder } = useData();
    if (!order) return null;

    const client = clients.find(c => c.id === order.clientId);
    const orderModels = models.filter(m => order.modelIds.includes(m.id));
    
    const handleDelete = () => {
        if (window.confirm(`Вы уверены, что хотите удалить заказ #${order.id.toUpperCase()}?`)) {
            deleteOrder(order.id);
            onClose();
        }
    }

    return (
        <div className={`fixed top-0 right-0 h-full w-full max-w-xl bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-40 ${order ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="flex flex-col h-full">
                <header className="flex items-center justify-between p-4 bg-gray-50 border-b">
                    <h2 className="text-xl font-bold text-gray-800">Заказ #{order.id.toUpperCase()}</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200">
                        <XIcon className="h-6 w-6 text-gray-600" />
                    </button>
                </header>
                <div className="flex-1 p-6 overflow-y-auto space-y-6">
                    {/* Block 1: General Info */}
                    <div className="p-4 border rounded-lg">
                        <h3 className="font-semibold mb-2">Общая информация</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><strong>Клиент:</strong> {client?.name}</div>
                            <div><strong>Контакты:</strong> {client?.phone}</div>
                            <div><strong>Тип:</strong> {order.orderType}</div>
                            <div><strong>Статус:</strong> <span className={`px-2 py-1 text-xs font-semibold rounded-full ${STATUS_COLORS[order.status]}`}>{order.status}</span></div>
                            <div className="flex items-center"><CalendarIcon className="mr-2 text-gray-500" /> <strong>Создан:</strong> {new Date(order.creationDate).toLocaleDateString()}</div>
                            <div className="flex items-center"><ClockIcon className="mr-2 text-red-500" /> <strong>Дедлайн:</strong> {new Date(order.deadline).toLocaleDateString()}</div>
                        </div>
                    </div>

                    {/* Block 2: Print Params */}
                    <div className="p-4 border rounded-lg">
                        <h3 className="font-semibold mb-2">Параметры печати</h3>
                         <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><strong>Материал:</strong> {order.material}</div>
                            <div><strong>Цвет:</strong> {order.color}</div>
                            <div><strong>Качество:</strong> {order.quality}</div>
                            <div><strong>Приоритет:</strong> {order.priority}</div>
                            <div className="col-span-2"><strong>Описание:</strong> {order.description}</div>
                        </div>
                    </div>
                    
                     {/* Block for Financials */}
                    <div className="p-4 border rounded-lg bg-blue-50">
                        <h3 className="font-semibold mb-3 text-gray-800">Финансы</h3>
                        <div className="grid grid-cols-3 gap-4 text-sm text-center">
                           <div>
                                <strong className="text-gray-600 block">Себестоимость:</strong>
                                <p className="text-lg font-semibold text-gray-800">
                                    {order.costPrice ? `${order.costPrice.toLocaleString('ru-RU')} ₽` : 'Не указана'}
                                </p>
                            </div>
                            <div>
                                <strong className="text-gray-600 block">Наценка:</strong>
                                <p className="text-lg font-semibold text-gray-800">
                                    {order.markup !== undefined ? `${order.markup}%` : 'N/A'}
                                </p>
                            </div>
                            <div>
                                <strong className="text-gray-600 block">Итоговая стоимость:</strong>
                                <p className="text-lg font-semibold text-brand-blue">
                                    {order.totalPrice ? `${order.totalPrice.toLocaleString('ru-RU')} ₽` : 'Не указана'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Block 3: Models */}
                    <div className="p-4 border rounded-lg">
                        <h3 className="font-semibold mb-2">Привязанные модели</h3>
                        <ul className="space-y-2">
                           {orderModels.map(model => (
                               <li key={model.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                                   <div className="flex items-center">
                                       <ModelsIcon className="h-5 w-5 mr-2 text-gray-500"/>
                                       <span>{model.fileName}</span>
                                   </div>
                                   <span className="text-xs text-gray-500">{model.format}</span>
                               </li>
                           ))}
                           {orderModels.length === 0 && <p className="text-sm text-gray-500">Модели не привязаны.</p>}
                        </ul>
                    </div>

                    {/* Block 4: History */}
                    <div className="p-4 border rounded-lg">
                        <h3 className="font-semibold mb-2">История изменений</h3>
                        <ul className="space-y-2 text-sm">
                           {order.history.map((entry, index) => (
                               <li key={index} className="flex items-start text-gray-600">
                                   <div className="flex-shrink-0 mr-3">
                                        <UserIcon className="h-4 w-4 mt-1 text-gray-400"/>
                                   </div>
                                   <div>
                                       <p><strong className="font-medium text-gray-800">{entry.user}</strong> - {entry.action}</p>
                                       <p className="text-xs text-gray-400">{new Date(entry.date).toLocaleString('ru-RU')}</p>
                                   </div>
                               </li>
                           ))}
                        </ul>
                    </div>
                </div>
                <footer className="p-4 bg-gray-50 border-t flex justify-end space-x-2">
                    <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-100">Создать задачу печати</button>
                    <button onClick={handleDelete} className="px-4 py-2 text-sm font-medium text-white bg-red-600 border rounded-lg hover:bg-red-700">Удалить</button>
                    <button className="px-4 py-2 text-sm font-medium text-white bg-brand-blue border rounded-lg hover:bg-blue-700">Сохранить</button>
                </footer>
            </div>
        </div>
    );
};


const OrdersScreen: React.FC = () => {
    const { orders, clients } = useData();
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);

    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const client = clients.find(c => c.id === order.clientId);
            const searchLower = searchQuery.toLowerCase();
            const clientMatch = client?.name.toLowerCase().includes(searchLower);
            const idMatch = order.id.toLowerCase().includes(searchLower);
            const statusMatch = statusFilter === 'all' || order.status === statusFilter;
            
            return (clientMatch || idMatch) && statusMatch;
        });
    }, [orders, clients, searchQuery, statusFilter]);

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-bold text-gray-800">Список заказов</h1>
                <button 
                  onClick={() => setCreateModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 text-white bg-brand-blue rounded-lg shadow hover:bg-blue-700 transition-colors">
                    <PlusIcon />
                    Создать заказ
                </button>
            </header>

            <div className="flex flex-wrap items-center gap-4">
                <input
                    type="text"
                    placeholder="Поиск по № заказа или клиенту..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="flex-grow px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none placeholder-gray-400"
                />
                <select 
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as OrderStatus | 'all')}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none bg-white"
                >
                    <option value="all">Все статусы</option>
                    {Object.values(OrderStatus).map(status => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                {['№ заказа', 'Клиент', 'Дедлайн', 'Статус', 'Стоимость', 'Модели'].map(header => (
                                    <th key={header} className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider">{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredOrders.map(order => {
                                const client = clients.find(c => c.id === order.clientId);
                                const priorityStyle = PRIORITY_STYLES[order.priority];
                                return (
                                    <tr key={order.id} onClick={() => setSelectedOrder(order)} className="hover:bg-gray-50 cursor-pointer">
                                        <td className="p-3 font-mono text-sm text-brand-blue">
                                            <div className="flex items-center">
                                                <span className={`mr-2 font-bold text-lg ${priorityStyle.color}`}>{priorityStyle.icon}</span>
                                                <span>{order.id.toUpperCase()}</span>
                                            </div>
                                        </td>
                                        <td className="p-3">{client?.name}</td>
                                        <td className="p-3 text-red-600">{new Date(order.deadline).toLocaleDateString('ru-RU')}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${STATUS_COLORS[order.status]}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="p-3 text-sm">
                                            <div className="font-bold">{order.totalPrice ? `${order.totalPrice.toLocaleString('ru-RU')} ₽` : '-'}</div>
                                            <div className="text-xs text-gray-500">Себест: {order.costPrice ? `${order.costPrice.toLocaleString('ru-RU')} ₽` : '-'}</div>
                                        </td>
                                        <td className="p-3 text-center">{order.modelIds.length}</td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
            <OrderPanel order={selectedOrder} onClose={() => setSelectedOrder(null)} />
            <CreateOrderModal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} />
            {selectedOrder && <div className="fixed inset-0 bg-black bg-opacity-25 z-30" onClick={() => setSelectedOrder(null)}></div>}
        </div>
    );
};

export default OrdersScreen;