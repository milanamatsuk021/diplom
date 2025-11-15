
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Material, MaterialType } from '../types';
import { PlusIcon } from '../components/Icons';
import { Modal } from '../components/Modal';

const TransactionModal: React.FC<{
    isOpen: boolean, 
    onClose: () => void,
    type: 'Приход' | 'Расход'
}> = ({isOpen, onClose, type}) => {
    const { materials, orders } = useData();
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`${type} материала`}>
            <form className="space-y-4">
                 <div>
                    <label htmlFor="material" className="block text-sm font-medium text-gray-700">Материал</label>
                    <select id="material" className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md bg-white">
                        <option>Выберите материал</option>
                        {materials.map(m => <option key={m.id} value={m.id}>{m.name} - {m.color}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Количество</label>
                    <input type="number" id="amount" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm" />
                </div>
                {type === 'Расход' && (
                     <div>
                        <label htmlFor="order" className="block text-sm font-medium text-gray-700">Заказ/Задача</label>
                        <select id="order" className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm rounded-md bg-white">
                            <option>Выберите заказ</option>
                            {orders.map(o => <option key={o.id} value={o.id}>#{o.id.toUpperCase()}</option>)}
                        </select>
                    </div>
                )}
                 <div className="pt-4 flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Отмена</button>
                    <button type="submit" className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-700">Сохранить</button>
                </div>
            </form>
        </Modal>
    );
}

const COLOR_MAP: Record<string, string> = {
    'Серый': 'bg-gray-500',
    'Белый': 'bg-gray-200 border border-gray-300',
    'Прозрачный': 'bg-gray-300',
    'Синий': 'bg-blue-500',
    'Бронза': 'bg-amber-600',
};

const MaterialsScreen: React.FC = () => {
    const { materials } = useData();
    const [modalType, setModalType] = useState<'Приход' | 'Расход' | null>(null);

    const getStockIndicator = (material: Material) => {
        const percentage = material.stock / material.minStock;
        if (percentage <= 1) return <div className="w-4 h-4 rounded-full bg-red-500" title="Критический остаток"></div>;
        if (percentage <= 1.2) return <div className="w-4 h-4 rounded-full bg-yellow-400" title="Мало"></div>;
        return <div className="w-4 h-4 rounded-full bg-green-500" title="Норма"></div>;
    }

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-bold text-gray-800">Склад материалов</h1>
                 <div className="flex items-center gap-2">
                    <button onClick={() => setModalType('Приход')} className="flex items-center gap-2 px-4 py-2 text-white bg-brand-green rounded-lg shadow hover:bg-green-700 transition-colors">Приход</button>
                    <button onClick={() => setModalType('Расход')} className="flex items-center gap-2 px-4 py-2 text-white bg-brand-yellow rounded-lg shadow hover:bg-yellow-600 transition-colors">Расход</button>
                    <button className="flex items-center gap-2 px-4 py-2 text-white bg-brand-blue rounded-lg shadow hover:bg-blue-700 transition-colors">
                        <PlusIcon />
                        Добавить материал
                    </button>
                 </div>
            </header>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                         <thead className="bg-gray-50">
                            <tr>
                                <th className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider"></th>
                                {['Наименование', 'Тип', 'Остаток', 'Ед. изм.', 'Мин. остаток'].map(header => (
                                    <th key={header} className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider">{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {materials.map(material => (
                                <tr key={material.id} className="hover:bg-gray-50">
                                    <td className="p-3 flex justify-center items-center">{getStockIndicator(material)}</td>
                                    <td className="p-3 font-medium">
                                        <div className="flex items-center gap-3">
                                            <span 
                                                className={`block w-4 h-4 rounded-full ${COLOR_MAP[material.color] || 'bg-gray-400'}`} 
                                                title={material.color}>
                                            </span>
                                            <span>{material.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-3">{material.type}</td>
                                    <td className="p-3 font-bold">{material.stock.toFixed(2)}</td>
                                    <td className="p-3">{material.unit}</td>
                                    <td className="p-3 text-red-500">{material.minStock.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {modalType && <TransactionModal isOpen={!!modalType} onClose={() => setModalType(null)} type={modalType} />}
        </div>
    );
};

export default MaterialsScreen;
