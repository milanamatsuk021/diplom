import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';

const CalculatorScreen: React.FC = () => {
  const { models, materials } = useData();
  const [electricityCost, setElectricityCost] = useState(8.8);
  const [amortizationCost, setAmortizationCost] = useState(18.5);

  const { costPerHour, costPerMinute } = useMemo(() => {
    const costPerHour = electricityCost + amortizationCost;
    const costPerMinute = costPerHour / 60;
    return { costPerHour, costPerMinute };
  }, [electricityCost, amortizationCost]);

  const calculationResults = useMemo(() => {
    return models.map(model => {
      const timeCost = model.printTime * costPerMinute;
      
      const materialDetails = model.estimatedConsumption.map(cons => {
          const material = materials.find(m => m.id === cons.materialId);
          if (!material) return { name: 'Неизвестный материал', cost: 0, amount: cons.amount };
          
          // Assuming material.price is per kg and cons.amount is in grams
          const cost = (cons.amount / 1000) * material.price;
          return { name: `${material.name} ${material.color}`, cost, amount: cons.amount };
      });

      const totalMaterialCost = materialDetails.reduce((acc, curr) => acc + curr.cost, 0);
      const totalCost = timeCost + totalMaterialCost;

      return {
        modelId: model.id,
        modelName: model.name,
        printTime: model.printTime,
        materialDetails,
        totalCost,
      };
    });
  }, [models, materials, costPerMinute]);

  const handleCostChange = (setter: React.Dispatch<React.SetStateAction<number>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseFloat(e.target.value);
      if (!isNaN(value)) {
          setter(value);
      }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Калькулятор себестоимости</h1>

      <div className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Параметры расчёта</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label htmlFor="electricity" className="block text-sm font-medium text-gray-600">Электричество (₽/час)</label>
            <input
              type="number"
              id="electricity"
              value={electricityCost}
              onChange={handleCostChange(setElectricityCost)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="amortization" className="block text-sm font-medium text-gray-600">Амортизация (₽/час)</label>
            <input
              type="number"
              id="amortization"
              value={amortizationCost}
              onChange={handleCostChange(setAmortizationCost)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue focus:border-brand-blue sm:text-sm"
            />
          </div>
          <div className="bg-gray-50 p-3 rounded-md">
            <p className="text-sm font-medium text-gray-600">Всего за 1 час (₽)</p>
            <p className="text-lg font-bold text-gray-800">{costPerHour.toFixed(2)}</p>
          </div>
          <div className="bg-gray-50 p-3 rounded-md">
            <p className="text-sm font-medium text-gray-600">Всего за 1 минуту (₽)</p>
            <p className="text-lg font-bold text-gray-800">{costPerMinute.toFixed(3)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider">№</th>
                <th className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider">Модель</th>
                <th className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider">Время (мин)</th>
                <th className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider">Материалы</th>
                <th className="p-3 font-semibold text-sm text-gray-600 uppercase tracking-wider text-right">Себестоимость (₽)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {calculationResults.map((item, index) => (
                <tr key={item.modelId} className="hover:bg-gray-50">
                  <td className="p-3 text-sm text-gray-500">{index + 1}</td>
                  <td className="p-3 font-medium">{item.modelName}</td>
                  <td className="p-3">{item.printTime}</td>
                  <td className="p-3 text-sm">
                    {item.materialDetails.map((mat, i) => (
                        <div key={i}>{mat.name}: <span className="font-mono">{mat.amount}г</span></div>
                    ))}
                  </td>
                  <td className="p-3 text-right font-bold font-mono text-brand-blue">{item.totalCost.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CalculatorScreen;