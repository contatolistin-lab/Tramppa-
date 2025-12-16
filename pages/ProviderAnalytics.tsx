
import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { User } from '../types';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle, ArrowLeft, Briefcase, MapPin, User as UserIcon,
  XCircle, Calendar, HelpCircle, AlertCircle, LayoutDashboard, Trophy, Clock, RefreshCw, DollarSign
} from 'lucide-react';
import { Button } from '../components/Button';

export const ProviderAnalytics: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Estado para armazenar a seleção do usuário (Concluído vs Cancelado) por ID de serviço
  const [selections, setSelections] = useState<Record<string, 'completed' | 'cancelled' | null>>({});

  // Dados
  const [kpis, setKpis] = useState({ 
      total: 0, completed: 0, cancelled: 0, in_progress: 0, closed_pending: 0
  });
  const [requestsList, setRequestsList] = useState<any[]>([]);

  // Auth Check
  useEffect(() => {
    const unsub = api.onUserChange((u) => {
      if (u) {
        if (u.tipo !== 'prestador') navigate('/start'); 
        setUser(u);
      } else {
        navigate('/login');
      }
    });
    return () => unsub();
  }, [navigate]);

  // Função para carregar dados
  const loadData = useCallback(() => {
      if (!user) return;
      setLoading(true);
      
      const unsubscribe = api.subscribeToProviderDashboardData(user.id, (data) => {
          console.log("Dados recebidos no ProviderAnalytics:", data);
          setKpis(data.summary);
          setRequestsList(data.requests);
          setLoading(false);
      });

      return unsubscribe;
  }, [user]);

  useEffect(() => {
    let unsubscribe: any;
    if (user) {
        unsubscribe = loadData();
    }
    return () => {
        if (unsubscribe && typeof unsubscribe === 'function') unsubscribe();
    };
  }, [user, loadData]);

  // Manipulador de Seleção (Múltipla Escolha)
  const handleSelectOption = (gigId: string, option: 'completed' | 'cancelled') => {
      setSelections(prev => ({
          ...prev,
          [gigId]: option
      }));
  };

  // Manipulador de Confirmação
  const handleConfirm = async (gigId: string) => {
      const choice = selections[gigId];
      if (!choice) return;

      const label = choice === 'completed' ? 'CONCLUÍDO' : 'CANCELADO';
      if (!confirm(`Confirmar que este serviço foi ${label}?`)) return;

      try {
          await api.updateGigStatus(gigId, choice);
          setSelections(prev => {
              const newState = { ...prev };
              delete newState[gigId];
              return newState;
          });
      } catch (e: any) {
          alert("Erro ao atualizar: " + e.message);
      }
  };

  // Separação de Listas
  const inProgressList = requestsList.filter(r => r.status === 'in_progress');
  const finishedList = requestsList.filter(r => r.status !== 'in_progress' && r.status !== 'closed_pending_classification');

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans pb-20">
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <button 
                        onClick={() => navigate('/provider')}
                        className="flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium text-sm mb-2"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Voltar para Ofertas
                    </button>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                        Meus Serviços <span className="text-brand-600">Aceitos</span>
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Acompanhamento oficial de todos os bicos que você aceitou realizar.
                    </p>
                </div>
                
                {/* Botão de Refresh Manual */}
                <button 
                    onClick={() => window.location.reload()} 
                    className="flex items-center text-brand-600 hover:text-brand-800 bg-brand-50 hover:bg-brand-100 px-4 py-2 rounded-lg transition-colors text-sm font-bold"
                >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Atualizar Lista
                </button>
            </div>

            {loading ? (
                <div className="space-y-6 mt-8">
                    <div className="h-40 bg-gray-200 rounded-2xl animate-pulse"></div>
                    <div className="h-64 bg-gray-200 rounded-2xl animate-pulse"></div>
                </div>
            ) : (
                <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    
                    {/* COUNTER HERO SECTION */}
                    <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-3xl p-8 text-white shadow-xl shadow-brand-200 relative overflow-hidden flex flex-col md:flex-row items-center justify-between">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 z-0 blur-3xl"></div>
                        
                        <div className="relative z-10 mb-6 md:mb-0 text-center md:text-left">
                            <h2 className="text-brand-100 font-bold uppercase tracking-wider text-sm mb-1 flex items-center justify-center md:justify-start gap-2">
                                <Trophy className="w-4 h-4" /> Total Acumulado
                            </h2>
                            <div className="text-7xl font-black leading-none tracking-tight">
                                {kpis.total}
                            </div>
                            <p className="text-brand-200 text-sm mt-2">
                                Serviços aceitos desde o início
                            </p>
                        </div>
                        
                        <div className="relative z-10 flex gap-4">
                            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 text-center min-w-[110px]">
                                <div className="text-3xl font-bold">{kpis.in_progress}</div>
                                <div className="text-[10px] font-bold uppercase text-brand-100 mt-1">Em Andamento</div>
                            </div>
                            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 text-center min-w-[110px]">
                                <div className="text-3xl font-bold text-green-300">{kpis.completed}</div>
                                <div className="text-[10px] font-bold uppercase text-brand-100 mt-1">Concluídos</div>
                            </div>
                        </div>
                    </div>

                    {/* EMPTY STATE */}
                    {requestsList.length === 0 && (
                        <div className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Briefcase className="w-10 h-10 text-gray-300" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">Você ainda não aceitou nenhum serviço</h3>
                            <p className="text-gray-500 mt-2 mb-6 max-w-sm mx-auto">
                                Se você aceitou um serviço e ele não apareceu aqui, tente clicar no botão "Atualizar Lista" acima.
                            </p>
                            <Button onClick={() => navigate('/provider')}>
                                Ver Oportunidades
                            </Button>
                        </div>
                    )}

                    {/* ÁREA DE AÇÃO - SERVIÇOS ATIVOS */}
                    {inProgressList.length > 0 && (
                        <div>
                            <div className="flex items-center gap-3 mb-6 bg-blue-50 p-4 rounded-xl border border-blue-100">
                                <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg">
                                    <Clock className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Precisa da sua atenção</h2>
                                    <p className="text-sm text-gray-600">Finalize os serviços abaixo para atualizar seu histórico.</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {inProgressList.map((gig) => {
                                    const selected = selections[gig.id];

                                    return (
                                        <div key={gig.id} className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                                            <div className="bg-white p-6 border-b border-gray-100">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-blue-200">
                                                                Em Andamento
                                                            </span>
                                                            <span className="text-xs text-gray-400 font-mono">#{gig.id.substring(0,6)}</span>
                                                        </div>
                                                        <h3 className="text-xl font-bold text-gray-900 leading-tight">{gig.title}</h3>
                                                    </div>
                                                    {/* Display Value */}
                                                    {gig.serviceValue && (
                                                        <div className="text-right">
                                                            <div className="text-[10px] font-bold text-gray-400 uppercase">Valor</div>
                                                            <div className="text-xl font-extrabold text-green-600 flex items-center justify-end">
                                                                <DollarSign className="w-4 h-4 mr-0.5" />
                                                                {gig.serviceValue}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600">
                                                    <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                                                        <UserIcon className="w-4 h-4 mr-2 text-gray-400" />
                                                        <span className="font-bold">{gig.contact_name}</span>
                                                    </div>
                                                    <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                                                        <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                                                        <span>{gig.serviceAddress || gig.city}</span>
                                                    </div>
                                                    <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                                                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                        <span>{gig.serviceDate || 'Data a definir'}</span>
                                                    </div>
                                                    <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                                                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                                                        <span>{gig.serviceTime || 'Horário a definir'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-6 bg-gray-50/50">
                                                <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center justify-center">
                                                    <HelpCircle className="w-4 h-4 mr-2 text-brand-600" />
                                                    Resultado do Serviço:
                                                </h4>

                                                <div className="grid grid-cols-2 gap-4 mb-4">
                                                    <button
                                                        onClick={() => handleSelectOption(gig.id, 'completed')}
                                                        className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                                                            selected === 'completed' 
                                                            ? 'border-green-500 bg-green-50 ring-1 ring-green-500' 
                                                            : 'border-gray-200 bg-white hover:border-green-300'
                                                        }`}
                                                    >
                                                        <CheckCircle className={`w-6 h-6 mb-2 ${selected === 'completed' ? 'text-green-600' : 'text-gray-300'}`} />
                                                        <span className={`font-bold ${selected === 'completed' ? 'text-green-700' : 'text-gray-500'}`}>Concluído</span>
                                                    </button>

                                                    <button
                                                        onClick={() => handleSelectOption(gig.id, 'cancelled')}
                                                        className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                                                            selected === 'cancelled' 
                                                            ? 'border-red-500 bg-red-50 ring-1 ring-red-500' 
                                                            : 'border-gray-200 bg-white hover:border-red-300'
                                                        }`}
                                                    >
                                                        <XCircle className={`w-6 h-6 mb-2 ${selected === 'cancelled' ? 'text-red-600' : 'text-gray-300'}`} />
                                                        <span className={`font-bold ${selected === 'cancelled' ? 'text-red-700' : 'text-gray-500'}`}>Cancelado</span>
                                                    </button>
                                                </div>

                                                <Button 
                                                    disabled={!selected}
                                                    onClick={() => handleConfirm(gig.id)}
                                                    className={`w-full py-3 font-bold shadow-md transition-all ${
                                                        selected === 'completed' ? 'bg-green-600 hover:bg-green-700' :
                                                        selected === 'cancelled' ? 'bg-red-600 hover:bg-red-700' :
                                                        'bg-gray-300 text-gray-500'
                                                    }`}
                                                >
                                                    {selected ? 'Confirmar Status' : 'Selecione uma opção'}
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* --- LISTA DE HISTÓRICO --- */}
                    {finishedList.length > 0 && (
                        <div className="pt-8 border-t border-gray-200">
                             <div className="flex items-center gap-3 mb-6">
                                <div className="bg-gray-100 p-2 rounded-xl text-gray-600">
                                    <LayoutDashboard className="w-5 h-5" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">Histórico de Pedidos Aceitos</h3>
                            </div>

                            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider border-b border-gray-100">
                                            <tr>
                                                <th className="px-6 py-4 font-bold">Serviço</th>
                                                <th className="px-6 py-4 font-bold">Data</th>
                                                <th className="px-6 py-4 font-bold text-center">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {finishedList.map((req, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-gray-900">{req.title}</div>
                                                        <div className="text-xs text-gray-500 mt-0.5 flex items-center">
                                                            <UserIcon className="w-3 h-3 mr-1" /> {req.contact_name}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600 font-medium">
                                                        {new Date(req.accepted_at || req.date).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        {req.status === 'completed' ? (
                                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                                                                Concluído
                                                            </span>
                                                        ) : req.status === 'cancelled' ? (
                                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                                                                Cancelado
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-500 capitalize bg-gray-100 px-2 py-1 rounded-full text-xs">{req.status}</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            )}
        </div>
    </div>
  );
};
