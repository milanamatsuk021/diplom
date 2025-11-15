export enum OrderStatus {
  New = 'Новый',
  Processing = 'В обработке',
  InQueue = 'В очереди на печать',
  Printing = 'Печать',
  PostProcessing = 'Постобработка',
  Ready = 'Готов',
  Delivered = 'Выдан клиенту',
  Cancelled = 'Отменён',
}

export enum JobStatus {
  Planned = 'Запланирована',
  Printing = 'Печатается',
  Completed = 'Выполнена',
  Error = 'Ошибка',
  Cancelled = 'Отменена',
}

export enum OrderPriority {
  Low = 'Низкий',
  Medium = 'Средний',
  High = 'Высокий',
}

export enum OrderType {
  Internal = 'Внутренний',
  External = 'Внешний',
}

export enum PrinterStatus {
  Working = 'В работе',
  Idle = 'Простаивает',
  Repair = 'Ремонт',
}

export enum MaterialType {
  FDMPlastic = 'Пластик (FDM)',
  Resin = 'Смола (SLA/DLP)',
  Powder = 'Порошок (SLS)',
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
}

export interface Model3D {
  id: string;
  name: string;
  fileName: string;
  format: 'STL' | 'OBJ' | '3MF';
  orderId?: string;
  material: string; // Kept for simplicity, but detailed consumption is better
  printTime: number; // in minutes
  comment: string;
  uploadDate: string;
  itemType: string;
  estimatedConsumption: { materialId: string; amount: number }[]; // amount in grams
}

export interface OrderHistory {
    date: string;
    user: string;
    action: string;
}

export interface Order {
  id: string;
  clientId: string;
  orderType: OrderType;
  creationDate: string;
  deadline: string;
  priority: OrderPriority;
  description: string;
  modelIds: string[];
  material: string;
  color: string;
  quality: string;
  estimatedTime: number; // in minutes
  costPrice?: number;
  totalPrice?: number;
  markup?: number;
  status: OrderStatus;
  operator: string;
  history: OrderHistory[];
}

export interface Printer {
  id: string;
  name:string;
  model: string;
  workspace: { x: number; y: number; z: number };
  supportedMaterials: string[];
  status: PrinterStatus;
}

export interface PrintJob {
  id: string;
  orderId: string;
  modelIds: string[];
  printerId: string;
  startTime: string;
  endTime: string;
  status: JobStatus;
  operator: string;
  materialConsumption: number; // in grams or ml
}

export interface Material {
  id: string;
  name: string;
  color: string;
  type: MaterialType;
  unit: 'кг' | 'литр';
  stock: number;
  minStock: number;
  price: number; // Price per unit (kg or liter)
}

export interface MaterialTransaction {
  id: string;
  materialId: string;
  type: 'Приход' | 'Расход';
  amount: number;
  date: string;
  orderId?: string;
  comment?: string;
}