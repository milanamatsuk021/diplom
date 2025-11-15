
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { PlusIcon } from '../components/Icons';
import { JOB_STATUS_COLORS, PRINTER_STATUS_COLORS } from '../constants';
import { JobStatus } from '../types';
import { Modal } from '../components/Modal';

const CreateJobModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { orders, models, printers } = useData();
    // Simple form state - in a real app, this would be more robust
    const [selectedOrder, setSelectedOrder] = useState<string>('');

    const availableModels = selectedOrder ? models.filter(m => m.orderId === selectedOrder) : [];

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Создать задачу печати">
            <form className="space-y-4">
                <div>
                    <label htmlFor="order" className="block text-sm font-medium text-gray-700">Заказ</label>
                    <select id="order" value={selectedOrder} onChange={(e) => setSelectedOrder(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md bg-white">
                        <option value="">Выберите заказ</option>
                        {orders.map(o => <option key={o.id} value={o.id}>#{o.id.toUpperCase()} - {useData().clients.find(c=>c.id === o.clientId)?.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Модели</label>
                    <div className="mt-2 space-y-2 max-h-40 overflow-y-auto p-2 border rounded-md">
                        {availableModels.length > 0 ? availableModels.map(model => (
                             <div key={model.id} className="flex items-center">
                                <input id={`model-${model.id}`} name="models" type="checkbox" className="h-4 w-4 text-brand-blue border-gray-300 rounded" />
                                <label htmlFor={`model-${model.id}`} className="ml-3 min-w-0 flex-1 text-gray-700">{model.name}</label>
                            </div>
                        )) : <p className="text-sm text-gray-500">Выберите заказ для просмотра моделей.</p>}
                    </div>
                </div>
                 <div>
                    <label htmlFor="printer" className="block text-sm font-medium text-gray-700">Принтер</label>
                    <select id="printer" className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md bg-white">
                        {printers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="startTime" className="block text-sm font-medium text-gray-700">Время начала</label>
                        <input type="datetime-local" id="startTime" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm" />
                    </div>
                    <div>
                        <label htmlFor="printTime" className="block text-sm font-medium text-gray-700">Ожидаемое время (мин)</label>
                        <input type="number" id="printTime" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm" />
                    </div>
                </div>
                 <div className="pt-4 flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Отмена</button>
                    <button type="submit" className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-700">Создать</button>
                </div>
            </form>
        </Modal>
    );
};

type ViewMode = 'list' | 'timeline';

const PrintersScreen: React.FC = () => {
    const { jobs, orders, models, printers } = useData();
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [isModalOpen, setModalOpen] = useState(false);

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-bold text-gray-800">Очередь печати</h1>
                <div className="flex items-center gap-4">
                    <div className="flex items-center bg-gray-200 rounded-lg p-1">
                        <button onClick={() => setViewMode('list')} className={`px-3 py-1 text-sm rounded-md ${viewMode === 'list' ? 'bg-white shadow' : ''}`}>Список</button>
                        <button onClick={() => setViewMode('timeline')} className={`px-3 py-1 text-sm rounded-md ${viewMode === 'timeline' ? 'bg-white shadow' : ''}`}>Таймлайн</button>
                    </div>
                    <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 text-white bg-brand-blue rounded-lg shadow hover:bg-blue-700 transition-colors">
                        <PlusIcon />
                        Создать задачу
                    </button>
                </div>
            </header>

            {viewMode === 'list' && (
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                             <thead className="bg-gray-50">
                                <tr>
                                    {['Принтер', 'Заказ', 'Модель', 'Начало', 'Окончание', 'Статус'].map(header => (
                                        <th key={header} className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider">{header}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {jobs.map(job => {
                                    const printer = printers.find(p => p.id === job.printerId);
                                    const model = models.find(m => job.modelIds.includes(m.id));
                                    return (
                                        <tr key={job.id} className="hover:bg-gray-50">
                                            <td className="p-3">{printer?.name}</td>
                                            <td className="p-3 font-mono text-brand-blue">{job.orderId.toUpperCase()}</td>
                                            <td className="p-3">{model?.name}</td>
                                            <td className="p-3">{new Date(job.startTime).toLocaleString('ru-RU')}</td>
                                            <td className="p-3">{new Date(job.endTime).toLocaleString('ru-RU')}</td>
                                            <td className="p-3">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${JOB_STATUS_COLORS[job.status]}`}>{job.status}</span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {viewMode === 'timeline' && (
                <div className="bg-white rounded-xl shadow-md p-4 overflow-x-auto">
                    <div className="grid gap-y-4" style={{ gridTemplateColumns: '150px 1fr' }}>
                        {printers.map(printer => (
                            <React.Fragment key={printer.id}>
                                <div className="font-bold pr-4 text-right border-r flex flex-col justify-center items-end">
                                    <span>{printer.name}</span>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs text-gray-500">{printer.status}</span>
                                        <div className={`w-3 h-3 rounded-full ${PRINTER_STATUS_COLORS[printer.status]}`}></div>
                                    </div>
                                </div>
                                <div className="relative h-20 bg-gray-100 rounded-lg ml-4">
                                    {/* Timeline grid lines */}
                                    <div className="absolute inset-0 flex justify-between">
                                        {[...Array(24)].map((_, i) => (
                                            <div key={i} className="w-px h-full bg-gray-200">
                                                {i > 0 && <span className="absolute -top-5 text-xs text-gray-400 -translate-x-1/2">{i}:00</span>}
                                            </div>
                                        ))}
                                    </div>
                                    {/* Jobs */}
                                    {jobs.filter(j => j.printerId === printer.id).map(job => {
                                        const start = new Date(job.startTime);
                                        const end = new Date(job.endTime);
                                        const duration = (end.getTime() - start.getTime()) / (1000 * 60); // minutes
                                        const startOffset = (start.getHours() * 60 + start.getMinutes()); // minutes from midnight
                                        
                                        const left = (startOffset / (24 * 60)) * 100;
                                        const width = (duration / (24 * 60)) * 100;

                                        const model = models.find(m => job.modelIds.includes(m.id));

                                        return (
                                            <div
                                                key={job.id}
                                                className={`absolute top-2 bottom-2 rounded-lg p-2 text-white flex flex-col justify-center overflow-hidden cursor-pointer hover:opacity-80 ${JOB_STATUS_COLORS[job.status]}`}
                                                style={{ left: `${left}%`, width: `${width}%` }}
                                                title={`Заказ ${job.orderId.toUpperCase()}: ${model?.name}\nСтатус: ${job.status}\n${start.toLocaleTimeString()} - ${end.toLocaleTimeString()}`}
                                            >
                                                <p className="text-xs font-bold truncate">#{job.orderId.toUpperCase()}</p>
                                                <p className="text-xxs truncate">{model?.name}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            )}
            <CreateJobModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} />
        </div>
    );
};

export default PrintersScreen;
