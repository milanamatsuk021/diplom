import React, { createContext, useState, useContext, ReactNode } from 'react';
import type { Order, Client, Model3D, Printer, PrintJob, Material, MaterialTransaction } from '../types';
import { MOCK_ORDERS, MOCK_CLIENTS, MOCK_MODELS, MOCK_PRINTERS, MOCK_JOBS, MOCK_MATERIALS, MOCK_TRANSACTIONS } from '../data/mockData';

interface DataContextType {
  orders: Order[];
  clients: Client[];
  models: Model3D[];
  printers: Printer[];
  jobs: PrintJob[];
  materials: Material[];
  transactions: MaterialTransaction[];
  addOrder: (order: Order) => void;
  updateOrder: (updatedOrder: Order) => void;
  deleteOrder: (orderId: string) => void;
  addModel: (model: Model3D) => void;
  createJob: (job: PrintJob) => void;
  updateJobStatus: (jobId: string, status: PrintJob['status']) => void;
  addMaterial: (material: Material) => void;
  addMaterialTransaction: (transaction: MaterialTransaction) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);
  const [models, setModels] = useState<Model3D[]>(MOCK_MODELS);
  const [printers, setPrinters] = useState<Printer[]>(MOCK_PRINTERS);
  const [jobs, setJobs] = useState<PrintJob[]>(MOCK_JOBS);
  const [materials, setMaterials] = useState<Material[]>(MOCK_MATERIALS);
  const [transactions, setTransactions] = useState<MaterialTransaction[]>(MOCK_TRANSACTIONS);

  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
  };

  const updateOrder = (updatedOrder: Order) => {
    setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
  };
  
  const deleteOrder = (orderId: string) => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
  };

  const addModel = (model: Model3D) => {
    setModels(prev => [model, ...prev]);
  };

  const createJob = (job: PrintJob) => {
    setJobs(prev => [job, ...prev]);
  };

  const updateJobStatus = (jobId: string, status: PrintJob['status']) => {
    setJobs(prev => prev.map(job => job.id === jobId ? {...job, status} : job));
  };

  const addMaterial = (material: Material) => {
    setMaterials(prev => [...prev, material]);
  }

  const addMaterialTransaction = (transaction: MaterialTransaction) => {
    setTransactions(prev => [transaction, ...prev]);
    const material = materials.find(m => m.id === transaction.materialId);
    if (material) {
        const newStock = transaction.type === 'Приход'
            ? material.stock + transaction.amount
            : material.stock - transaction.amount;
        setMaterials(prev => prev.map(m => m.id === transaction.materialId ? {...m, stock: newStock} : m));
    }
  }

  const value = {
    orders,
    clients,
    models,
    printers,
    jobs,
    materials,
    transactions,
    addOrder,
    updateOrder,
    deleteOrder,
    addModel,
    createJob,
    updateJobStatus,
    addMaterial,
    addMaterialTransaction,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};