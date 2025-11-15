
import type { OrderStatus, OrderPriority, JobStatus, PrinterStatus } from './types';

export const STATUS_COLORS: Record<OrderStatus, string> = {
  'Новый': 'bg-gray-200 text-gray-800',
  'В обработке': 'bg-blue-200 text-blue-800',
  'В очереди на печать': 'bg-purple-200 text-purple-800',
  'Печать': 'bg-indigo-200 text-indigo-800',
  'Постобработка': 'bg-yellow-200 text-yellow-800',
  'Готов': 'bg-green-200 text-green-800',
  'Выдан клиенту': 'bg-green-500 text-white',
  'Отменён': 'bg-red-200 text-red-800',
};

export const JOB_STATUS_COLORS: Record<JobStatus, string> = {
    'Запланирована': 'bg-gray-400',
    'Печатается': 'bg-blue-500',
    'Выполнена': 'bg-green-500',
    'Ошибка': 'bg-red-500',
    'Отменена': 'bg-yellow-500',
};

export const PRINTER_STATUS_COLORS: Record<PrinterStatus, string> = {
    'В работе': 'bg-blue-500',
    'Простаивает': 'bg-green-500',
    'Ремонт': 'bg-red-500',
};


export const PRIORITY_STYLES: Record<OrderPriority, {icon: string, color: string}> = {
    'Низкий': { icon: '↓', color: 'text-gray-500' },
    'Средний': { icon: '→', color: 'text-blue-500' },
    'Высокий': { icon: '↑', color: 'text-red-500' },
}

export const operators = ['Иван Петров', 'Сергей Сидоров', 'Анна Кузнецова'];
