
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { FeedbackPost } from '../types';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Megaphone, AlertTriangle, User, Shield, RefreshCw } from 'lucide-react';
import { Button } from '../components/Button';

export const AdminFeedback: React.FC = () => {
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState<FeedbackPost[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
        const data = await api.feedback.getAll();
        setFeedbacks(data);
    } catch (e) {
        console.error(e);
        alert("Erro ao carregar feedbacks. Verifique o console.");
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatDate = (timestamp: any) => {
     if (!timestamp) return '-';
     const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
     return date.toLocaleString();
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
       <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
             <Button variant="outline" onClick={() => navigate('/start')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
             </Button>
             <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <Shield className="w-6 h-6 mr-2 text-brand-600" />
                Painel Administrativo de Feedback
             </h1>
          </div>
          <Button onClick={loadData} variant="secondary" isLoading={loading}>
             <RefreshCw className="w-4 h-4 mr-2" /> Atualizar
          </Button>
       </div>

       {feedbacks.length === 0 && !loading ? (
           <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
               <p className="text-gray-500">Nenhum feedback encontrado nas coleções.</p>
           </div>
       ) : (
           <div className="grid gap-4">
               {feedbacks.map((item, idx) => (
                   <div key={item.id || idx} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-6">
                       <div className="flex-shrink-0">
                           <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                               item.type === 'reclamacao' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                           }`}>
                               {item.type === 'reclamacao' ? <AlertTriangle className="w-6 h-6" /> : <Megaphone className="w-6 h-6" />}
                           </div>
                       </div>
                       <div className="flex-1">
                           <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-2">
                               <h3 className="text-lg font-bold text-gray-900 capitalize">
                                   {item.type} - {item.target}
                               </h3>
                               <span className="text-xs text-gray-400 font-mono">
                                   {formatDate(item.createdAt)}
                                   {(item as any).isFallback && <span className="ml-2 bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded text-[10px]">FALLBACK</span>}
                               </span>
                           </div>
                           
                           {item.targetName && (
                               <div className="text-sm font-semibold text-gray-700 mb-2 bg-gray-50 px-3 py-1 rounded inline-block">
                                   Envolvido: {item.targetName}
                               </div>
                           )}

                           <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                               {item.content}
                           </p>

                           <div className="mt-4 pt-4 border-t border-gray-100 flex items-center text-sm text-gray-400">
                               <User className="w-4 h-4 mr-1" />
                               Enviado por Usuário ID: <span className="font-mono ml-1 select-all">{item.userId}</span>
                               <span className="mx-2">•</span>
                               <span className="capitalize">{item.userType}</span>
                           </div>
                       </div>
                   </div>
               ))}
           </div>
       )}
    </div>
  );
};
