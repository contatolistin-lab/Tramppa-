
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, ServiceRequest } from '../types';
import { Button } from '../components/Button';
import { ClipboardList, Clock, ArrowLeft, MapPin, Plus, Check, AlertCircle, XCircle, MessageCircle, Eye, Sparkles, Heart, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const MyRequests: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = api.onUserChange((u) => {
      if (u) {
        setUser(u);
      } else {
        navigate('/login');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = api.subscribeToMyRequests(user.id, (data) => {
      setRequests(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleToggleStatus = async (req: ServiceRequest) => {
    if (!user || !req.id) return;

    const newStatus = req.status === 'open' ? 'completed' : 'open';
    const reqId = String(req.id);
    
    setProcessingId(reqId);
    setError(null);

    try {
        await api.updateGigStatus(reqId, newStatus);
    } catch (error: any) {
        console.error("Erro ao alterar status", error);
        setError(error.message || "Erro desconhecido ao alterar status.");
        setTimeout(() => setError(null), 5000); 
    } finally {
        setProcessingId(null);
    }
  };

  const handleViewMessages = () => {
      navigate('/notifications');
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto pb-20 relative px-4">
      
      {/* Toast de Erro */}
      {error && (
        <div className="fixed top-20 right-4 z-50 bg-red-600 text-white px-6 py-4 rounded-2xl shadow-xl animate-bounce flex items-center">
            <XCircle className="w-6 h-6 mr-3" />
            <span>{error}</span>
        </div>
      )}

      {/* Botão Voltar */}
      <div className="mb-6 pt-6">
        <button 
            onClick={() => navigate('/start')}
            className="group flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium px-4 py-2 rounded-xl hover:bg-white bg-transparent border border-transparent hover:border-pink-100"
        >
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Voltar ao Menu
        </button>
      </div>
      
      {/* Header Charmoso */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6 border-b border-pink-100 pb-8">
        <div>
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
                <div className="bg-brand-100 p-2 rounded-2xl text-brand-600 rotate-3">
                    <ClipboardList className="w-8 h-8" />
                </div>
                Seus Pedidos
            </h1>
            <p className="text-gray-500 mt-2 text-lg">
               Acompanhe aqui tudo o que você solicitou à nossa comunidade.
            </p>
        </div>
        
        <Button 
            onClick={() => navigate('/client')} 
            className="w-full md:w-auto flex items-center justify-center py-4 px-6 rounded-2xl shadow-lg shadow-brand-200 hover:shadow-brand-300 transform hover:-translate-y-1 transition-all"
        >
            <Plus className="w-5 h-5 mr-2" />
            Pedir Ajuda Agora
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-100 border-t-brand-600 mx-auto mb-4"></div>
            <p className="text-gray-400 font-medium animate-pulse">Consultando sua agenda...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[2.5rem] border border-pink-50 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-40 h-40 bg-brand-50 rounded-full blur-3xl"></div>
            
            <div className="bg-pink-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10">
                <Heart className="w-10 h-10 text-pink-300 fill-current" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Tudo tranquilo por aqui!</h3>
            <p className="text-gray-500 max-w-sm mx-auto mb-8 text-lg">
                Você ainda não fez nenhum pedido. Que tal encontrar uma profissional hoje?
            </p>
            <Button onClick={() => navigate('/client')} variant="outline" className="px-8 border-2 rounded-xl">
                Criar Primeiro Pedido
            </Button>
        </div>
      ) : (
        <div className="grid gap-8">
            {requests.map((req) => {
                const isProcessing = processingId === String(req.id);
                const isCompleted = req.status === 'completed';
                const reqId = String(req.id);
                
                return (
                    <div 
                        key={reqId} 
                        className={`group relative bg-white rounded-[2rem] p-6 sm:p-8 border transition-all duration-300 ${
                            isCompleted 
                            ? 'border-gray-100 bg-gray-50/50 opacity-90 grayscale-[0.3]' 
                            : 'border-pink-100 shadow-sm hover:shadow-xl hover:shadow-pink-100/50 hover:border-pink-200'
                        } ${isProcessing ? 'opacity-70 pointer-events-none cursor-wait' : ''}`}
                    >
                        {/* Indicador Lateral de Status */}
                        <div className={`absolute top-8 left-0 w-1.5 h-16 rounded-r-full transition-colors ${isCompleted ? 'bg-green-400' : 'bg-brand-500'}`}></div>

                        <div className="flex flex-col md:flex-row justify-between gap-8 pl-4">
                            {/* Coluna Principal */}
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h3 className={`text-xl font-extrabold ${isCompleted ? 'text-gray-500 line-through decoration-gray-300' : 'text-gray-900'}`}>
                                            {req.title}
                                        </h3>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border flex items-center gap-1 ${
                                            isCompleted 
                                            ? 'bg-gray-100 text-gray-500 border-gray-200' 
                                            : 'bg-green-50 text-green-700 border-green-200'
                                        }`}>
                                            {isCompleted ? <Check className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                                            {isCompleted ? 'Resolvido' : 'Em Aberto'}
                                        </span>
                                    </div>
                                </div>
                                
                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-5 font-medium">
                                    <span className="flex items-center bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                        <Clock className="w-4 h-4 mr-2 text-brand-400" />
                                        {req.date}
                                    </span>
                                    <span className="flex items-center bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                        <MapPin className="w-4 h-4 mr-2 text-brand-400" />
                                        {req.city} • {req.neighborhood}
                                    </span>
                                </div>

                                <div className={`relative p-5 rounded-2xl border text-sm leading-relaxed ${
                                    isCompleted 
                                    ? 'bg-gray-100 border-gray-200 text-gray-400 italic' 
                                    : 'bg-pink-50/30 border-pink-100 text-gray-700'
                                }`}>
                                    "{req.description}"
                                </div>

                                {/* Botão de Mensagens */}
                                <div className="mt-6">
                                    <button 
                                        onClick={handleViewMessages}
                                        className="inline-flex items-center text-sm font-bold text-brand-600 hover:text-brand-800 transition-colors group/btn"
                                    >
                                        <div className="p-2 rounded-full bg-brand-50 group-hover/btn:bg-brand-100 mr-2 transition-colors">
                                            <MessageCircle className="w-4 h-4" />
                                        </div>
                                        Ver Mensagens e Propostas
                                    </button>
                                </div>
                            </div>

                            {/* Coluna Lateral (Toggle Status) */}
                            <div className="flex flex-col items-end justify-start min-w-[200px] border-l border-gray-50 pl-6 md:border-l-0 md:pl-0 border-t md:border-t-0 pt-6 md:pt-0">
                                <div className="mb-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right w-full flex items-center justify-end gap-1">
                                    Status do Pedido <AlertCircle className="w-3 h-3" />
                                </div>
                                
                                {/* Custom Toggle Switch */}
                                <label className="relative inline-flex items-center cursor-pointer group/toggle">
                                    <input 
                                        type="checkbox" 
                                        className="sr-only peer" 
                                        checked={isCompleted}
                                        onChange={() => handleToggleStatus(req)}
                                        disabled={isProcessing}
                                    />
                                    <div className="w-16 h-9 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-100 rounded-full peer peer-checked:bg-green-500 peer-checked:shadow-green-200 shadow-inner transition-all duration-300"></div>
                                    <div className="absolute left-[4px] top-[4px] bg-white w-7 h-7 rounded-full shadow-md transition-all duration-300 peer-checked:translate-x-full peer-checked:border-green-500 flex items-center justify-center">
                                        {isCompleted ? <Check className="w-4 h-4 text-green-500" strokeWidth={3} /> : <div className="w-2 h-2 rounded-full bg-gray-300" />}
                                    </div>
                                </label>

                                <div className="mt-4 text-right">
                                    <span className={`block font-bold text-sm transition-colors ${isCompleted ? 'text-green-600' : 'text-brand-600'}`}>
                                        {isCompleted ? 'Concluído com Sucesso' : 'Procurando Profissional'}
                                    </span>
                                    <span className="text-xs text-gray-400 mt-1 block max-w-[150px] leading-tight ml-auto">
                                        {isCompleted 
                                            ? "Este pedido não aparece mais na lista pública." 
                                            : "Seu pedido está visível para nossas parceiras."}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
      )}
    </div>
  );
};
