import { Order, Client, Model3D, Printer, PrintJob, Material, MaterialTransaction, OrderStatus, OrderPriority, OrderType, PrinterStatus, JobStatus, MaterialType } from '../types';

export const MOCK_CLIENTS: Client[] = [
  { id: 'c1', name: 'ООО "Технопром"', phone: '+7-916-123-45-67', email: 'contact@technoprom.ru' },
  { id: 'c2', name: 'ИП Смирнов А.А.', phone: '+7-926-765-43-21', email: 'smirnov.aa@gmail.com' },
  { id: 'c3', name: 'Внутренний отдел R&D', phone: '10-20', email: 'rnd@company.local' },
];

export const MOCK_MODELS: Model3D[] = [
  { id: 'm1', name: 'Корпус прибора v2', fileName: 'case_v2.stl', format: 'STL', orderId: 'o1', material: 'ABS', printTime: 240, comment: 'Высокая точность', uploadDate: '2023-10-25', itemType: 'Прототип', estimatedConsumption: [{ materialId: 'mat1', amount: 150 }] },
  { id: 'm2', name: 'Шестерня редуктора', fileName: 'gear.obj', format: 'OBJ', orderId: 'o2', material: 'PETG', printTime: 90, comment: 'Проверить размеры перед печатью', uploadDate: '2023-10-26', itemType: 'Деталь', estimatedConsumption: [{ materialId: 'mat3', amount: 55 }] },
  { id: 'm3', name: 'Кронштейн крепления', fileName: 'bracket.3mf', format: '3MF', orderId: 'o1', material: 'ABS', printTime: 120, comment: '', uploadDate: '2023-10-25', itemType: 'Деталь', estimatedConsumption: [{ materialId: 'mat1', amount: 80 }] },
  { id: 'm4', name: 'Сувенир "Логотип"', fileName: 'logo_souvenir.stl', format: 'STL', orderId: 'o3', material: 'PLA', printTime: 60, comment: 'Двухцветная печать', uploadDate: '2023-10-27', itemType: 'Сувенир', estimatedConsumption: [{ materialId: 'mat2', amount: 25 }, { materialId: 'mat5', amount: 10 }] },
  { id: 'm5', name: 'Ваза "Змея"', fileName: 'vase_snake.stl', format: 'STL', orderId: 'o4', material: 'Бронза', printTime: 310, comment: '', uploadDate: '2023-11-01', itemType: 'Сувенир', estimatedConsumption: [{ materialId: 'mat6', amount: 163 }] },
];

export const MOCK_ORDERS: Order[] = [
  { id: 'o1', clientId: 'c1', orderType: OrderType.External, creationDate: '2023-10-25', deadline: '2023-11-05', priority: OrderPriority.High, description: 'Прототип корпуса для нового устройства', modelIds: ['m1', 'm3'], material: 'ABS', color: 'Серый', quality: '0.15 мм', estimatedTime: 360, costPrice: 2500, totalPrice: 5000, markup: 100, status: OrderStatus.Printing, operator: 'Иван Петров', history: [{date: '2023-10-26', user: 'Иван Петров', action: 'Статус изменен на "Печать"'}] },
  { id: 'o2', clientId: 'c3', orderType: OrderType.Internal, creationDate: '2023-10-26', deadline: '2023-10-30', priority: OrderPriority.Medium, description: 'Запчасть для тестового стенда', modelIds: ['m2'], material: 'PETG', color: 'Прозрачный', quality: '0.2 мм', estimatedTime: 90, costPrice: 300, totalPrice: 600, markup: 100, status: OrderStatus.InQueue, operator: 'Сергей Сидоров', history: [{date: '2023-10-26', user: 'Сергей Сидоров', action: 'Статус изменен на "В очереди на печать"'}]},
  { id: 'o3', clientId: 'c2', orderType: OrderType.External, creationDate: '2023-10-27', deadline: '2023-11-01', priority: OrderPriority.Low, description: 'Партия сувениров для выставки', modelIds: ['m4'], material: 'PLA', color: 'Белый/Синий', quality: '0.2 мм', estimatedTime: 60, costPrice: 150, totalPrice: 450, markup: 200, status: OrderStatus.Processing, operator: 'Анна Кузнецова', history: [{date: '2023-10-27', user: 'Анна Кузнецова', action: 'Статус изменен на "В обработке"'}]},
  { id: 'o4', clientId: 'c1', orderType: OrderType.External, creationDate: '2023-10-28', deadline: '2023-11-10', priority: OrderPriority.Medium, description: 'Мастер-модель для литья', modelIds: ['m5'], material: 'Фотополимер', color: 'Серый', quality: '0.05 мм', estimatedTime: 480, costPrice: 3500, totalPrice: 7000, markup: 100, status: OrderStatus.New, operator: 'Иван Петров', history: [{date: '2023-10-28', user: 'Иван Петров', action: 'Заказ создан'}]},
];

export const MOCK_PRINTERS: Printer[] = [
    { id: 'p1', name: 'Picaso Designer X', model: 'Designer X', workspace: {x: 200, y: 200, z: 210}, supportedMaterials: ['ABS', 'PLA', 'PETG'], status: PrinterStatus.Working },
    { id: 'p2', name: 'FlashForge Creator 3', model: 'Creator 3', workspace: {x: 300, y: 250, z: 200}, supportedMaterials: ['ABS', 'PLA', 'PETG', 'TPU'], status: PrinterStatus.Idle },
    { id: 'p3', name: 'Formlabs Form 3', model: 'Form 3', workspace: {x: 145, y: 145, z: 185}, supportedMaterials: ['Фотополимер'], status: PrinterStatus.Repair },
];

export const MOCK_JOBS: PrintJob[] = [
    { id: 'j1', orderId: 'o1', modelIds: ['m1'], printerId: 'p1', startTime: '2023-10-26T14:00:00', endTime: '2023-10-26T18:00:00', status: JobStatus.Printing, operator: 'Иван Петров', materialConsumption: 150 },
    { id: 'j2', orderId: 'o2', modelIds: ['m2'], printerId: 'p2', startTime: '2023-10-27T09:00:00', endTime: '2023-10-27T10:30:00', status: JobStatus.Planned, operator: 'Сергей Сидоров', materialConsumption: 50 },
    { id: 'j3', orderId: 'o1', modelIds: ['m3'], printerId: 'p1', startTime: '2023-10-26T18:30:00', endTime: '2023-10-26T20:30:00', status: JobStatus.Planned, operator: 'Иван Петров', materialConsumption: 80 },
];

export const MOCK_MATERIALS: Material[] = [
    { id: 'mat1', name: 'ABS', color: 'Серый', type: MaterialType.FDMPlastic, unit: 'кг', stock: 4.5, minStock: 1, price: 1800 },
    { id: 'mat2', name: 'PLA', color: 'Белый', type: MaterialType.FDMPlastic, unit: 'кг', stock: 8.2, minStock: 2, price: 1600 },
    { id: 'mat3', name: 'PETG', color: 'Прозрачный', type: MaterialType.FDMPlastic, unit: 'кг', stock: 0.8, minStock: 1, price: 1770 },
    { id: 'mat4', name: 'Фотополимер Grey V4', color: 'Серый', type: MaterialType.Resin, unit: 'литр', stock: 2.5, minStock: 0.5, price: 5000 },
    { id: 'mat5', name: 'PLA', color: 'Синий', type: MaterialType.FDMPlastic, unit: 'кг', stock: 3.0, minStock: 1, price: 1650 },
    { id: 'mat6', name: 'PLA', color: 'Бронза', type: MaterialType.FDMPlastic, unit: 'кг', stock: 1.5, minStock: 0.5, price: 2044 },
];

export const MOCK_TRANSACTIONS: MaterialTransaction[] = [
    { id: 't1', materialId: 'mat1', type: 'Приход', amount: 5, date: '2023-10-20', comment: 'Поставка от "3D-Plast"' },
    { id: 't2', materialId: 'mat1', type: 'Расход', amount: 0.5, date: '2023-10-24', orderId: 'o_prev' },
    { id: 't3', materialId: 'mat3', type: 'Приход', amount: 1, date: '2023-10-22' },
];