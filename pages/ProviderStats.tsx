
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { BarChart, History } from 'lucide-react';
import { Button } from '../components/Button';
import { useNavigate } from 'react-router-dom';

export const ProviderStats: React.FC = () => {
  const navigate = useNavigate();
  const userString = localStorage.getItem('ab_user');
  const user: User | null = userString ? JSON.parse(userString) : null;
  const [activeTab, setActiveTab] = useState<'overview' | 'history'>('overview');
  const [completedGigs, setCompletedGigs] = useState<any[]>([]);

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem('ab_completed_gigs') || '[]');
    setCompletedGigs(history.reverse());
  }, []);

  if (!user || user.tipo !== 'prestador') {
    return <div className="text-center py-10">Acesso restrito a prestadores.</div>;
  }

  const baseStats = { weekly: { accepted: 2, completed: 1, revenue: 150.00 } };
  const realCompletedCount = completedGigs.length;
  const calculatedRevenue = baseStats.weekly.revenue + (realCompletedCount * 120);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Meu Desempenho</h1>
        <Button variant="outline" onClick={() => navigate('/provider')}>Voltar</Button>
      </div>

      <div className="flex border-b border-gray-200">
        <button onClick={() => setActiveTab('overview')} className={`pb-3 px-4 border-b-2 ${activeTab === 'overview' ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500'}`}>Visão Geral</button>
        <button onClick={() => setActiveTab('history')} className={`pb-3 px-4 border-b-2 ${activeTab === 'history' ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500'}`}>Histórico</button>
      </div>

      {activeTab === 'overview' ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
           <div className="grid grid-cols-2 gap-4 text-center">
             <div className="bg-gray-50 p-4 rounded">
               <div className="text-3xl font-bold">{realCompletedCount + 1}</div>
               <div className="text-sm text-gray-500">Concluídos</div>
             </div>
             <div className="bg-gray-50 p-4 rounded">
               <div className="text-3xl font-bold text-green-600">R$ {calculatedRevenue.toFixed(2)}</div>
               <div className="text-sm text-gray-500">Estimado</div>
             </div>
           </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
           {completedGigs.length === 0 ? (
             <div className="p-12 text-center text-gray-500">Nenhum serviço recente.</div>
           ) : (
             <div className="divide-y divide-gray-100">
                {completedGigs.map((gig: any, index: number) => (
                  <div key={index} className="p-6">
                     <h4 className="font-bold text-gray-900">{gig.title}</h4>
                     <p className="text-sm text-gray-500">Concluído em: {new Date(gig.completedAt).toLocaleDateString()}</p>
                  </div>
                ))}
             </div>
           )}
        </div>
      )}
    </div>
  );
};
