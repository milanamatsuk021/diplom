import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Model3D, Order } from '../types';
import { PlusIcon } from '../components/Icons';
import { Modal } from '../components/Modal';

const ModelDetailPanel: React.FC<{ model: Model3D | null; onClose: () => void; }> = ({ model, onClose }) => {
     if (!model) return null;
     return (
        <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform duration-300 z-40 p-6 flex flex-col">
            <h2 className="text-xl font-bold mb-4">Детали модели</h2>
            <p><strong>Название:</strong> {model.name}</p>
            <p><strong>Файл:</strong> {model.fileName}</p>
            <p><strong>Формат:</strong> {model.format}</p>
            <p><strong>Заказ:</strong> {model.orderId || 'Не привязан'}</p>
            <p><strong>Материал:</strong> {model.material}</p>
            <p><strong>Время печати:</strong> {model.printTime} мин.</p>
            <p><strong>Комментарий:</strong> {model.comment}</p>
            <div className="mt-auto flex justify-end gap-2">
                 <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-lg">Закрыть</button>
                 <button className="px-4 py-2 bg-brand-blue text-white rounded-lg">Привязать к заказу</button>
            </div>
        </div>
     )
};

const UploadModelModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { orders } = useData();
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Загрузить 3D модель">
            <form className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Файл(ы)</label>
                    <input type="file" multiple className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-brand-blue hover:file:bg-blue-100"/>
                </div>
                 <div>
                    <label htmlFor="modelName" className="block text-sm font-medium text-gray-700">Название модели</label>
                    <input type="text" id="modelName" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="order" className="block text-sm font-medium text-gray-700">Привязать к заказу</label>
                    <select id="order" className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md bg-white">
                        <option>Не привязывать</option>
                        {orders.map(o => <option key={o.id} value={o.id}>#{o.id.toUpperCase()} - {useData().clients.find(c=>c.id === o.clientId)?.name}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="itemType" className="block text-sm font-medium text-gray-700">Тип изделия</label>
                    <input type="text" id="itemType" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="material" className="block text-sm font-medium text-gray-700">Материал</label>
                    <input type="text" id="material" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="comment" className="block text-sm font-medium text-gray-700">Комментарий</label>
                    <textarea id="comment" rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm"></textarea>
                </div>
                <div className="pt-4 flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Отмена</button>
                    <button type="submit" className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-700">Сохранить</button>
                </div>
            </form>
        </Modal>
    );
};


const ModelsScreen: React.FC = () => {
    const { models, orders, clients } = useData();
    const [selectedModel, setSelectedModel] = useState<Model3D | null>(null);
    const [isUploadModalOpen, setUploadModalOpen] = useState(false);
    const [filter, setFilter] = useState('');

    const filteredModels = useMemo(() => {
        return models.filter(m => m.name.toLowerCase().includes(filter.toLowerCase()) || m.fileName.toLowerCase().includes(filter.toLowerCase()));
    }, [models, filter]);

    const getOrderClientName = (orderId?: string) => {
        if (!orderId) return 'N/A';
        const order = orders.find(o => o.id === orderId);
        if (!order) return 'N/A';
        const client = clients.find(c => c.id === order.clientId);
        return `#${orderId.toUpperCase()} - ${client?.name || 'Unknown'}`;
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-bold text-gray-800">3D Модели</h1>
                <button onClick={() => setUploadModalOpen(true)} className="flex items-center gap-2 px-4 py-2 text-white bg-brand-blue rounded-lg shadow hover:bg-blue-700 transition-colors">
                    <PlusIcon />
                    Загрузить модель
                </button>
            </header>

            <div>
                 <input
                    type="text"
                    placeholder="Поиск по названию или файлу..."
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    className="w-full max-w-sm px-4 py-2 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none placeholder-gray-400"
                />
            </div>
            
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                {['Название модели', 'Формат', 'Связанный заказ', 'Дата загрузки', 'Материал', 'Время печати (мин)'].map(header => (
                                    <th key={header} className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider">{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredModels.map(model => (
                                <tr key={model.id} onClick={() => setSelectedModel(model)} className="hover:bg-gray-50 cursor-pointer">
                                    <td className="p-3 font-medium">{model.name}</td>
                                    <td className="p-3"><span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs font-bold rounded">{model.format}</span></td>
                                    <td className="p-3 text-sm">{getOrderClientName(model.orderId)}</td>
                                    <td className="p-3 text-sm">{new Date(model.uploadDate).toLocaleDateString('ru-RU')}</td>
                                    <td className="p-3 text-sm">{model.material}</td>
                                    <td className="p-3 text-sm text-right">{model.printTime}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <ModelDetailPanel model={selectedModel} onClose={() => setSelectedModel(null)} />
            {/* FIX: Corrected component name from UploadModal to UploadModelModal. */}
            <UploadModelModal isOpen={isUploadModalOpen} onClose={() => setUploadModalOpen(false)} />
            {selectedModel && <div className="fixed inset-0 bg-black bg-opacity-25 z-30" onClick={() => setSelectedModel(null)}></div>}
        </div>
    );
};

export default ModelsScreen;