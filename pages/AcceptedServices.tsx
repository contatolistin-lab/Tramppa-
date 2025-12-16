
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, ServiceRequest } from '../types';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle, Clock, MapPin, 
  FileText, Calendar, User as UserIcon, MessageCircle, XCircle, RotateCcw, Briefcase, Pencil, Save, X, Heart, Sparkles
} from 'lucide-react';
import { Button } from '../components/Button';
import { ChatModal } from '../components/ChatModal';

export const AcceptedServices: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<ServiceRequest[]>([]);
  const [chatGig, setChatGig] = useState<ServiceRequest | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [contractorPhotos, setContractorPhotos] = useState<Record<string, string>>({});
  
  const [optimisticUpdates, setOptimisticUpdates] = useState<Record<string, 'completed' | 'cancelled' | 'in_progress' | 'deleted'>>({});

  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
      serviceValue: '',
      serviceDate: '',
      serviceTime: '',
      // providerComments removido da interface, mas mantido no estado base se necessário no futuro
      providerComments: '' 
  });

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

  useEffect(() => {
      if (!user) return;
      setLoading(true);
      
      const unsubscribe = api.subscribeToProviderDashboardData(user.id, (data) => {
          // Filtra dados vindos do banco para remover itens deletados ou inválidos
          const activeServices = data.requests.filter((r: ServiceRequest) => {
              // Garante que o serviço existe, tem ID, tem Título e não está marcado como deletado
              return r && r.id && r.title && r.status !== 'deleted';
          });
          setServices(activeServices);
          setLoading(false);
      });

      return unsubscribe;
  }, [user]);

  // Efeito para buscar fotos dos contratantes
  useEffect(() => {
    if (services.length === 0) return;
    
    const fetchPhotos = async () => {
        const uniqueOwnerIds = Array.from(new Set(services.map(s => s.owner_id).filter(Boolean))) as string[];
        const idsToFetch = uniqueOwnerIds.filter(id => !contractorPhotos[id]);
        
        if (idsToFetch.length === 0) return;

        const newPhotos: Record<string, string> = {};
        await Promise.all(idsToFetch.map(async (id) => {
             const u = await api.getUserPublicProfile(id);
             if (u && u.photo) newPhotos[id] = u.photo;
             else newPhotos[id] = ''; // Marca como buscado mas sem foto para não buscar de novo
        }));
        
        if (Object.keys(newPhotos).length > 0) {
            setContractorPhotos(prev => ({ ...prev, ...newPhotos }));
        }
    };
    fetchPhotos();
  }, [services]); 

  const handleOpenChat = (gig: ServiceRequest) => {
      setChatGig(gig);
  };

  const handleUpdateStatus = async (gigId: string, newStatus: 'completed' | 'cancelled' | 'in_progress' | 'deleted') => {
      if (processingId === gigId) return; 

      if (newStatus === 'deleted') {
          if (!window.confirm("Tem certeza que deseja remover este serviço da sua lista? O histórico será apagado permanentemente.")) {
              return;
          }
      }

      setProcessingId(gigId);
      if (newStatus !== 'deleted') {
          setOptimisticUpdates(prev => ({ ...prev, [gigId]: newStatus }));
      }

      try {
          await api.updateGigStatus(gigId, newStatus);
      } catch (error: any) {
          console.error(error);
          setOptimisticUpdates(prev => {
              const newState = { ...prev };
              delete newState[gigId];
              return newState;
          });
          alert("Erro ao atualizar status: " + error.message);
      } finally {
          setProcessingId(null);
      }
  };

  const handleEditClick = (gig: ServiceRequest) => {
      setEditingId(String(gig.id));
      setEditForm({
          serviceValue: gig.serviceValue || '',
          serviceDate: gig.serviceDate || '',
          serviceTime: gig.serviceTime || '',
          providerComments: gig.providerComments || ''
      });
  };

  const handleCancelEdit = () => {
      setEditingId(null);
  };

  const handleSaveEdit = async (gigId: string) => {
      setProcessingId(gigId);
      try {
          await api.updateGigDetails(gigId, editForm);
          setEditingId(null);
      } catch (e: any) {
          alert("Erro ao salvar alterações: " + e.message);
      } finally {
          setProcessingId(null);
      }
  };

  // Helper para formatar data BR
  const formatDateBR = (dateStr?: string) => {
      if (!dateStr) return 'A combinar';
      // Verifica se é formato YYYY-MM-DD
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          const [year, month, day] = dateStr.split('-');
          return `${day}/${month}/${year}`;
      }
      return dateStr;
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 pb-20">
      
      <div className="mb-8 pt-2">
        <button 
            onClick={() => navigate('/provider')}
            className="group flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium px-4 py-2 rounded-xl hover:bg-white bg-transparent border border-transparent hover:border-gray-200"
        >
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Voltar ao Menu
        </button>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4 border-b border-gray-200 pb-6">
         <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                <div className="p-2 bg-brand-100 rounded-lg text-brand-600">
                    <Sparkles className="w-8 h-8" />
                </div>
                Minha Agenda
            </h1>
            <p className="text-gray-500 mt-2 text-lg">
                Organize seus atendimentos e veja seu negócio crescer, mulher!
            </p>
         </div>
         
         <div className="flex gap-2">
            <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm text-sm font-medium text-gray-600 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-brand-500" />
                Compromissos: <span className="text-brand-600 font-bold">{services.length}</span>
            </div>
         </div>
      </div>

      {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
               <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-100 border-t-brand-600 mb-4"></div>
               <p className="text-gray-500 font-medium">Organizando sua agenda...</p>
          </div>
      ) : services.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-100 to-white"></div>
               <div className="w-24 h-24 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6 animate-in fade-in zoom-in duration-500">
                  <Heart className="w-10 h-10 text-brand-300 fill-current" />
               </div>
               <h3 className="text-xl font-bold text-gray-900">Sua agenda está livre</h3>
               <p className="text-gray-500 mt-2 mb-8 max-w-sm mx-auto leading-relaxed">
                   Que tal aproveitar para conquistar novas clientes hoje? Tem muitas mulheres precisando da sua ajuda no Mural.
               </p>
               <Button onClick={() => navigate('/provider')} className="px-8 py-4 shadow-lg hover:shadow-xl text-lg rounded-2xl">
                   <Sparkles className="w-5 h-5 mr-2" />
                   Buscar Clientes Agora
               </Button>
          </div>
      ) : (
          <div className="space-y-6">
              {services.map((gig) => {
                  if (!gig || !gig.id || !gig.title || gig.status === 'deleted') return null;
                  
                  const gigId = String(gig.id);
                  const currentStatus = optimisticUpdates[gigId] || gig.status || 'in_progress';
                  
                  const isInProgress = currentStatus === 'in_progress';
                  const isCompleted = currentStatus === 'completed';
                  const isCancelled = currentStatus === 'cancelled';
                  const isProcessing = processingId === gigId;
                  const isEditing = editingId === gigId;
                  
                  return (
                      <div 
                        key={gigId} 
                        className={`group relative bg-white rounded-3xl border transition-all duration-300 overflow-hidden ${
                            isCompleted 
                                ? 'border-gray-200 opacity-90 hover:opacity-100 bg-gray-50/50' 
                                : isCancelled 
                                    ? 'border-red-100 bg-red-50/10' 
                                    : 'border-brand-100 shadow-sm hover:shadow-xl hover:border-brand-300 ring-1 ring-transparent hover:ring-brand-100'
                        }`}
                      >
                          {/* Status Strip Lateral */}
                          <div className={`absolute top-0 left-0 w-2 h-full transition-colors ${
                              isCompleted ? 'bg-green-400' : isCancelled ? 'bg-red-400' : 'bg-brand-500'
                          }`}></div>

                          <div className="p-6 sm:p-8 pl-8 sm:pl-10">
                              
                              {/* Header do Card */}
                              <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
                                  <div className="flex-1">
                                      <div className="flex items-center gap-3 mb-2">
                                          {isInProgress && (
                                              <span className="bg-brand-50 text-brand-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center border border-brand-100">
                                                  <Clock className="w-3 h-3 mr-1.5" /> A Realizar
                                              </span>
                                          )}
                                          {isCompleted && (
                                              <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center border border-green-100">
                                                  <CheckCircle className="w-3 h-3 mr-1.5" /> Trabalho Entregue
                                              </span>
                                          )}
                                          {isCancelled && (
                                              <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center border border-red-100">
                                                  <XCircle className="w-3 h-3 mr-1.5" /> Não Realizado
                                              </span>
                                          )}
                                          <span className="text-gray-400 text-xs font-mono tracking-wider">#{gigId.slice(0, 6)}</span>
                                      </div>
                                      <h3 className={`text-2xl font-bold leading-tight ${isCancelled ? 'text-gray-500 line-through' : 'text-gray-900 group-hover:text-brand-700 transition-colors'}`}>
                                          {gig.title}
                                      </h3>
                                  </div>

                                  <div className={`flex flex-col items-end ${isCancelled ? 'opacity-50' : ''}`}>
                                      <div className="flex items-center gap-2 mb-0.5">
                                          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Valor a Receber</span>
                                          {!isEditing && !isCancelled && isInProgress && (
                                              <button onClick={() => handleEditClick(gig)} className="text-brand-600 hover:text-brand-800 transition-colors p-1" title="Editar Valor/Data">
                                                  <Pencil className="w-3 h-3" />
                                              </button>
                                          )}
                                      </div>
                                      
                                      {isEditing ? (
                                          <div className="flex items-center gap-1">
                                              <span className="text-lg font-bold text-gray-500">R$</span>
                                              <input 
                                                  type="text" 
                                                  value={editForm.serviceValue}
                                                  onChange={(e) => setEditForm({...editForm, serviceValue: e.target.value})}
                                                  className="w-24 px-2 py-1 border border-brand-300 rounded-lg text-xl font-black text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500"
                                              />
                                          </div>
                                      ) : (
                                          <div className="flex items-center text-2xl font-black text-green-600 bg-green-50 px-4 py-1.5 rounded-xl border border-green-100 shadow-sm">
                                              <span className="mr-1 text-lg opacity-70">R$</span>
                                              {gig.serviceValue || 'A combinar'}
                                          </div>
                                      )}
                                  </div>
                              </div>

                              {/* Grid de Informações */}
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                                  
                                  <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 flex items-center gap-3 hover:bg-white hover:border-brand-100 transition-colors">
                                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-brand-600 shadow-sm border border-brand-50">
                                          <Calendar className="w-5 h-5" />
                                      </div>
                                      <div className="flex-1">
                                          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Dia Agendado</p>
                                          {isEditing ? (
                                              <input 
                                                  type="date" 
                                                  value={editForm.serviceDate}
                                                  onChange={(e) => setEditForm({...editForm, serviceDate: e.target.value})}
                                                  className="w-full text-sm font-semibold border border-brand-300 rounded px-1 py-0.5 mt-1"
                                              />
                                          ) : (
                                              <p className="text-sm font-bold text-gray-800">
                                                  {formatDateBR(gig.serviceDate)}
                                              </p>
                                          )}
                                      </div>
                                  </div>

                                  <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 flex items-center gap-3 hover:bg-white hover:border-brand-100 transition-colors">
                                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-brand-600 shadow-sm border border-brand-50">
                                          <Clock className="w-5 h-5" />
                                      </div>
                                      <div className="flex-1">
                                          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Horário</p>
                                          {isEditing ? (
                                              <input 
                                                  type="time" 
                                                  value={editForm.serviceTime}
                                                  onChange={(e) => setEditForm({...editForm, serviceTime: e.target.value})}
                                                  className="w-full text-sm font-semibold border border-brand-300 rounded px-1 py-0.5 mt-1"
                                              />
                                          ) : (
                                              <p className="text-sm font-bold text-gray-800">{gig.serviceTime || 'A combinar'}</p>
                                          )}
                                      </div>
                                  </div>

                                  <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 flex items-center gap-3 md:col-span-2 hover:bg-white hover:border-brand-100 transition-colors">
                                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-brand-600 shadow-sm border border-brand-50 shrink-0">
                                          <MapPin className="w-5 h-5" />
                                      </div>
                                      <div className="min-w-0">
                                          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Onde será</p>
                                          <p className="text-sm font-bold text-gray-800 truncate" title={gig.serviceAddress || gig.city}>
                                              {gig.serviceAddress || gig.city}
                                          </p>
                                      </div>
                                  </div>

                                  <div className="bg-pink-50 p-3 rounded-2xl border border-pink-100 flex items-center gap-3 md:col-span-2 lg:col-span-4 hover:shadow-sm transition-all">
                                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-pink-600 shadow-sm shrink-0 overflow-hidden border border-pink-100">
                                          {gig.owner_id && contractorPhotos[gig.owner_id] ? (
                                             <img src={contractorPhotos[gig.owner_id]} alt={gig.contact_name} className="w-full h-full object-cover" />
                                          ) : (
                                             <UserIcon className="w-5 h-5" />
                                          )}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                          <p className="text-xs text-pink-400 font-bold uppercase tracking-wider">Cliente</p>
                                          <div className="flex items-center justify-between">
                                              <p className="text-sm font-bold text-pink-900">{gig.contact_name}</p>
                                              <button 
                                                onClick={() => handleOpenChat(gig)}
                                                className="text-xs bg-white text-pink-600 px-4 py-1.5 rounded-lg font-bold shadow-sm hover:bg-pink-600 hover:text-white transition-colors flex items-center border border-pink-100"
                                              >
                                                  <MessageCircle className="w-3.5 h-3.5 mr-1.5" /> Mensagem
                                              </button>
                                          </div>
                                      </div>
                                  </div>
                              </div>
                              
                              {/* Actions Bar - Edit Mode */}
                              {isEditing && (
                                  <div className="flex justify-end gap-3 mb-6 animate-in fade-in slide-in-from-bottom-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
                                      <button 
                                          onClick={handleCancelEdit}
                                          className="flex items-center px-4 py-2 bg-white hover:bg-gray-100 text-gray-600 rounded-xl text-sm font-bold transition-colors border border-gray-200 shadow-sm"
                                      >
                                          <X className="w-4 h-4 mr-2" /> Cancelar
                                      </button>
                                      <button 
                                          onClick={() => handleSaveEdit(gigId)}
                                          className="flex items-center px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md transition-colors"
                                      >
                                          <Save className="w-4 h-4 mr-2" /> Salvar Alterações
                                      </button>
                                  </div>
                              )}

                              {/* Footer de Ações (Status) */}
                              {!isEditing && (
                                <div className="flex flex-col sm:flex-row justify-end items-center gap-4 pt-6 border-t border-gray-100">
                                    
                                    {/* Ações quando EM ANDAMENTO */}
                                    {isInProgress && (
                                        <div className="flex w-full sm:w-auto gap-3">
                                            <button 
                                                disabled={isProcessing}
                                                onClick={(e) => { e.stopPropagation(); handleUpdateStatus(gigId, 'cancelled'); }}
                                                className="flex-1 sm:flex-none px-5 py-3 rounded-xl text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 transition-colors disabled:opacity-50"
                                            >
                                                Não Realizado
                                            </button>
                                            <button 
                                                disabled={isProcessing}
                                                onClick={(e) => { e.stopPropagation(); handleUpdateStatus(gigId, 'completed'); }}
                                                className="flex-1 sm:flex-none px-6 py-3 rounded-xl text-sm font-bold text-white bg-green-500 hover:bg-green-600 shadow-lg shadow-green-200 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none flex items-center justify-center"
                                            >
                                                <CheckCircle className="w-4 h-4 mr-2" />
                                                Trabalho Concluído
                                            </button>
                                        </div>
                                    )}

                                    {/* Ações quando FINALIZADO (Reabrir ou Excluir) */}
                                    {(isCompleted || isCancelled) && (
                                        <div className="flex w-full sm:w-auto gap-3">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleUpdateStatus(gigId, 'in_progress'); }}
                                                className="flex-1 sm:flex-none px-5 py-3 rounded-xl text-sm font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 hover:text-gray-700 transition-colors flex items-center justify-center"
                                            >
                                                <RotateCcw className="w-4 h-4 mr-2" />
                                                Reabrir Serviço
                                            </button>
                                        </div>
                                    )}
                                </div>
                              )}
                          </div>
                      </div>
                  );
              })}
          </div>
      )}

      {chatGig && user && (
        <ChatModal 
            gigId={chatGig.id || 'unknown'}
            gigTitle={chatGig.title}
            currentUser={user}
            receiverId={chatGig.owner_id || 'unknown'}
            onClose={() => setChatGig(null)}
        />
      )}

    </div>
  );
};
