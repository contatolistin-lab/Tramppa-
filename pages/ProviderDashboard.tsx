
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { api } from '../services/api'; 
import { Lock, Calendar, MessageCircle, Clock, ClipboardList, ArrowLeft, User as UserIcon, Tag, Shield, MapPin, Sparkles, AlertTriangle, Crown, CheckCircle, XCircle, Briefcase, ChevronRight, X, FileText, DollarSign, AlignLeft, Heart } from 'lucide-react';
import { User, ServiceRequest } from '../types';
import { ChatModal } from '../components/ChatModal';

export const ProviderDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [availableGigs, setAvailableGigs] = useState<ServiceRequest[]>([]);
  const [activeGigs, setActiveGigs] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatGig, setChatGig] = useState<ServiceRequest | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  // Cache de fotos das contratantes para a lista (Mural)
  const [ownerPhotos, setOwnerPhotos] = useState<Record<string, string>>({});

  // Accept Modal States
  const [gigToAccept, setGigToAccept] = useState<ServiceRequest | null>(null);
  const [contractorPhoto, setContractorPhoto] = useState<string | null>(null);
  const [acceptForm, setAcceptForm] = useState({
      serviceValue: '',
      serviceDate: '',
      serviceTime: '',
      serviceAddress: '',
      providerComments: ''
  });

  useEffect(() => {
    const unsub = api.onUserChange(u => {
       if (u) {
         setUser(u);
       } else {
         navigate('/login');
       }
    });
    return () => unsub();
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    
    // Subscribe to available gigs (status: open)
    const unsubscribeAvailable = api.subscribeToAvailableGigs((gigs) => {
        setAvailableGigs(gigs);
        setLoading(false);
    });

    // Subscribe to my active gigs (status: in_progress)
    const unsubscribeActive = api.subscribeToMyActiveGigs(user.id, (gigs) => {
        setActiveGigs(gigs);
    });

    return () => {
        unsubscribeAvailable();
        unsubscribeActive();
    };
  }, [user]);

  // Efeito para carregar fotos das contratantes do Mural
  useEffect(() => {
    if (availableGigs.length === 0) return;

    const fetchOwnerPhotos = async () => {
        // Filtra IDs que ainda não temos a foto
        const uniqueIds = Array.from(new Set(availableGigs.map(g => g.owner_id).filter(id => id && !ownerPhotos[id]))) as string[];
        
        if (uniqueIds.length === 0) return;

        const fetched: Record<string, string> = {};
        
        await Promise.all(uniqueIds.map(async (id) => {
            try {
                const profile = await api.getUserPublicProfile(id);
                if (profile?.photo) {
                    fetched[id] = profile.photo;
                } else {
                    fetched[id] = 'none'; // Marca como buscado (sem foto) para não tentar de novo
                }
            } catch (e) {
                fetched[id] = 'none';
            }
        }));

        setOwnerPhotos(prev => ({ ...prev, ...fetched }));
    };

    fetchOwnerPhotos();
  }, [availableGigs]);

  const handleChatAction = (gig: ServiceRequest) => {
    if (!user) return;
    setChatGig(gig);
  };

  const openAcceptModal = (e: React.MouseEvent, gig: ServiceRequest) => {
      e.stopPropagation();
      e.preventDefault();
      setGigToAccept(gig);
      setContractorPhoto(null);

      // Busca a foto do dono do pedido (contratante) para o MODAL
      if (gig.owner_id) {
          api.getUserPublicProfile(gig.owner_id).then(u => {
              if (u?.photo) setContractorPhoto(u.photo);
          });
      }
      
      // Tenta formatar a data sugerida se houver, ou deixa vazio
      setAcceptForm({
          serviceValue: '',
          serviceDate: '', 
          serviceTime: '',
          serviceAddress: gig.city || '',
          providerComments: ''
      });
  };

  const handleConfirmAccept = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!gigToAccept?.id) return;

      if (!acceptForm.serviceValue || !acceptForm.serviceDate || !acceptForm.serviceTime || !acceptForm.serviceAddress) {
          alert("Por favor, preencha todos os campos obrigatórios do serviço.");
          return;
      }

      setProcessingId(gigToAccept.id);
      try {
          console.log("Iniciando aceite detalhado:", gigToAccept.id);
          await api.acceptGig(gigToAccept.id, acceptForm);
          console.log("Serviço aceito com sucesso.");
          setGigToAccept(null); // Fecha modal
          navigate('/accepted-services'); // Redireciona para a nova página
      } catch (err: any) {
          console.error("Erro no aceite:", err);
          alert(err.message || "Erro ao aceitar pedido. Tente novamente.");
      } finally {
          setProcessingId(null);
      }
  };

  const handleSubscribe = () => {
    window.open('https://mpago.la/2Lwt6Xj', '_blank');
  };

  if (!user) return null;

  const isBlocked = user.subscription_status === 'blocked';
  
  const calculateDaysLeft = () => {
      if (!user.criado_em) return 7;
      const created = new Date(user.criado_em);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - created.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return Math.max(0, 7 - diffDays);
  };

  const daysLeft = calculateDaysLeft();
  const showTrialBanner = user.tipo === 'prestador' && user.subscription_status !== 'active';

  // Na lógica anterior, mostrávamos tudo junto. Vamos manter a lista de disponíveis como principal foco aqui.
  const displayList = [...availableGigs];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between mb-4 pt-4">
        <button 
            onClick={() => navigate('/start')}
            className="group flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-white"
        >
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Voltar para o Menu
        </button>
      </div>

      {showTrialBanner && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-pink-500 to-purple-600 text-white shadow-2xl shadow-pink-200 ring-1 ring-white/10 transform transition-all hover:scale-[1.01] duration-300">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white/10 blur-3xl mix-blend-overlay"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 rounded-full bg-pink-400/20 blur-3xl mix-blend-overlay"></div>
            
            <div className="relative z-10 p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-start gap-5">
                    <div className="p-3.5 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 shadow-inner shrink-0">
                        <Crown className="w-8 h-8 text-white drop-shadow-sm" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-white/20">
                                Presente para Você
                            </span>
                        </div>
                        <h3 className="text-2xl font-black text-white leading-tight mb-2 tracking-tight">
                            Sua Independência Começa Aqui
                        </h3>
                        <div className="text-pink-50 text-sm font-medium mb-1">
                           Você tem <span className="bg-white text-brand-600 px-2 py-0.5 rounded-lg font-bold text-base mx-0.5 shadow-sm">{daysLeft} dias grátis</span> para conquistar suas primeiras clientes.
                        </div>
                    </div>
                </div>
                
                <div className="w-full md:w-auto flex flex-col items-center gap-3 min-w-[200px]">
                    <button 
                        onClick={handleSubscribe}
                        className="w-full bg-green-500 hover:bg-green-400 text-white border-b-4 border-green-700 active:border-b-0 active:translate-y-1 shadow-xl transition-all py-4 px-8 text-lg font-black uppercase tracking-wide rounded-2xl flex items-center justify-center gap-2 group relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 skew-y-12"></div>
                        <span className="relative z-10 flex items-center gap-2">
                            Começar Agora
                            <Sparkles className="w-5 h-5 text-yellow-300 fill-current animate-pulse" />
                        </span>
                    </button>
                    <p className="text-white/80 text-xs font-semibold">
                        Cancele quando quiser
                    </p>
                </div>
            </div>
        </div>
      )}

      {/* ATALHO MEUS SERVIÇOS (Se houver ativos) */}
      {activeGigs.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-brand-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 bg-gradient-to-r from-white to-brand-50/30">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-brand-100 text-brand-600">
                 <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Seus trabalhos em andamento</h2>
                <p className="text-sm text-gray-500">Você tem <span className="font-bold text-brand-600">{activeGigs.length} clientes</span> esperando por você.</p>
              </div>
            </div>
            <Button onClick={() => navigate('/accepted-services')} className="w-full md:w-auto bg-brand-600 hover:bg-brand-700 border-none shadow-md">
                Ver Meus Compromissos <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
      )}

      <div className="flex items-center justify-between mt-8 mb-4">
         <div>
             <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                 <Sparkles className="w-5 h-5 text-yellow-500" />
                 Mural de Oportunidades
             </h2>
             <p className="text-sm text-gray-500 mt-1">Mulheres precisando de ajuda agora na sua região.</p>
         </div>
         <div className="flex gap-2">
            <span className="bg-brand-50 text-brand-600 px-3 py-1 rounded-full text-xs font-bold border border-brand-100">
                {availableGigs.length} oportunidades
            </span>
         </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
           <div className="animate-spin rounded-full h-10 w-10 border-4 border-brand-100 border-t-brand-500 mx-auto"></div>
           <p className="mt-4 text-gray-400 font-medium">Buscando as melhores ofertas...</p>
        </div>
      ) : displayList.length === 0 ? (
         <div className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-gray-200 shadow-sm">
           <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
               <ClipboardList className="w-10 h-10 text-gray-300" />
           </div>
           <h3 className="text-gray-900 font-bold text-lg">Tudo tranquilo por aqui</h3>
           <p className="text-gray-500 mt-2 max-w-sm mx-auto">
               Fique atenta, parceira! Novas solicitações de serviço aparecem automaticamente aqui.
           </p>
         </div>
      ) : (
        <div className="space-y-6">
            {displayList.map(gig => {
              const isOwner = user.id === gig.owner_id;
              const isProcessing = processingId === gig.id;
              const photoUrl = gig.owner_id ? ownerPhotos[gig.owner_id] : null;
              const hasPhoto = photoUrl && photoUrl !== 'none';
              
              return (
                <div 
                    key={gig.id} 
                    className="bg-white rounded-3xl border border-pink-100 shadow-sm overflow-hidden hover:shadow-lg hover:border-pink-200 transition-all duration-300 group"
                >
                  <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row justify-between items-start gap-4 bg-gradient-to-r from-white to-gray-50/50">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                             <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-1 ${
                                gig.urgency === 'alta' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                             }`}>
                                {gig.urgency === 'alta' && <AlertTriangle className="w-3 h-3" />}
                                {gig.urgency === 'alta' ? 'Precisa para Hoje' : 'Pode Agendar'}
                             </span>
                             <span className="text-xs text-gray-400 flex items-center bg-white px-2 py-1 rounded-lg border border-gray-100">
                                <Clock className="w-3 h-3 mr-1" /> Publicado {gig.date}
                             </span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-brand-600 transition-colors">{gig.title}</h3>
                        <div className="flex items-center text-sm text-gray-500 mt-2">
                            <MapPin className="w-4 h-4 mr-1 text-brand-400" />
                            <span className="font-medium">{gig.city}</span>
                            <span className="mx-1 text-gray-300">•</span>
                            <span>{gig.neighborhood}</span>
                        </div>
                    </div>
                    {isOwner && (
                        <span className="bg-brand-50 text-brand-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm border border-brand-100">
                            Seu Pedido
                        </span>
                    )}
                  </div>

                  <div className="p-6">
                      <div className="mb-6">
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                             <AlignLeft className="w-3 h-3" /> O que ela precisa
                          </h4>
                          <p className="text-gray-600 leading-relaxed bg-brand-50/30 p-4 rounded-2xl border border-brand-50 text-sm">
                             "{gig.description}"
                          </p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-50">
                          
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 border border-white shadow-sm overflow-hidden shrink-0">
                                  {hasPhoto ? (
                                      <img src={photoUrl} alt={gig.contact_name} className="w-full h-full object-cover" />
                                  ) : (
                                      <UserIcon className="w-5 h-5" />
                                  )}
                              </div>
                              <div>
                                  <div className="text-sm font-bold text-gray-900">{gig.contact_name}</div>
                                  <div className="text-xs text-green-600 flex items-center font-medium">
                                     <Shield className="w-3 h-3 mr-1" /> Cliente Verificada
                                  </div>
                              </div>
                          </div>

                          <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-3">
                              {!isOwner && user.tipo === 'prestador' && (
                                <Button 
                                    onClick={() => handleChatAction(gig)} 
                                    className="w-full sm:w-auto flex items-center justify-center bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 shadow-sm hover:shadow transition-all py-3 px-6 text-sm font-bold rounded-xl"
                                >
                                    <MessageCircle className="w-4 h-4 mr-2" />
                                    Tirar Dúvida
                                </Button>
                              )}

                              {!isOwner && user.tipo === 'prestador' && (
                                  <Button
                                      onClick={(e) => openAcceptModal(e, gig)}
                                      disabled={isProcessing}
                                      className="w-full sm:w-auto flex items-center justify-center bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-200 hover:shadow-brand-300 transition-all py-3 px-6 text-sm font-bold border-none rounded-xl"
                                  >
                                      <Heart className="w-4 h-4 mr-2" />
                                      Quero Atender
                                  </Button>
                              )}
                          </div>
                      </div>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* POPUP DE ACEITE DE SERVIÇO (MODAL MODERNIZADO) */}
      {gigToAccept && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
              <div 
                  className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 relative flex flex-col max-h-[90vh]"
                  onClick={(e) => e.stopPropagation()}
              >
                  {/* Header Gradiente */}
                  <div className="px-8 py-6 bg-gradient-to-r from-brand-500 to-pink-600 text-white flex justify-between items-center shrink-0">
                      <div>
                          <h3 className="font-bold text-xl flex items-center gap-2">
                              <Sparkles className="w-5 h-5 text-pink-200" /> 
                              Vamos fechar negócio?
                          </h3>
                          <p className="text-pink-100 text-xs mt-1 opacity-90">Envie sua proposta para a cliente confirmar.</p>
                      </div>
                      <button 
                        onClick={() => setGigToAccept(null)} 
                        className="bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors"
                      >
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  
                  <form onSubmit={handleConfirmAccept} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
                      
                      {/* Card de Resumo do Cliente (Read-only) */}
                      <div className="bg-pink-50/50 p-5 rounded-2xl border border-pink-100 space-y-4">
                          <div className="flex items-center gap-3 border-b border-pink-100 pb-3">
                              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-400 shadow-sm border border-gray-100 overflow-hidden">
                                  {contractorPhoto ? (
                                      <img src={contractorPhoto || ''} alt="" className="w-full h-full object-cover" onError={(e) => e.currentTarget.style.display = 'none'} />
                                  ) : null}
                                  {!contractorPhoto && <UserIcon className="w-5 h-5 text-brand-300" />}
                              </div>
                              <div>
                                  <div className="text-xs text-brand-400 font-bold uppercase tracking-wider">Cliente</div>
                                  <div className="font-bold text-gray-900 text-base">{gigToAccept.contact_name}</div>
                              </div>
                          </div>
                          <div>
                              <div className="text-xs text-gray-500 font-bold uppercase mb-2 flex items-center gap-1">
                                  <AlignLeft className="w-3 h-3" /> O pedido dela
                              </div>
                              <p className="text-sm text-gray-600 leading-relaxed bg-white p-3 rounded-xl border border-pink-50 text-justify shadow-sm">
                                  "{gigToAccept.description}"
                              </p>
                          </div>
                      </div>
                      
                      {/* Formulário Grid */}
                      <div>
                          <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                              <FileText className="w-4 h-4 text-brand-500" /> Sua Proposta
                          </h4>

                          <div className="grid grid-cols-2 gap-4">
                              {/* Valor */}
                              <div className="col-span-2">
                                  <label className="block text-xs font-bold text-gray-600 mb-1.5 ml-1">Valor do Serviço (R$)</label>
                                  <div className="relative group">
                                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                          <span className="text-brand-600 font-bold text-lg">R$</span>
                                      </div>
                                      <input 
                                        type="text" 
                                        required
                                        placeholder="Ex: 120,00"
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent focus:bg-white focus:border-brand-400 rounded-2xl outline-none text-xl font-bold text-gray-900 placeholder-gray-300 transition-all shadow-sm"
                                        value={acceptForm.serviceValue}
                                        onChange={e => setAcceptForm({...acceptForm, serviceValue: e.target.value})}
                                      />
                                  </div>
                              </div>
                              
                              {/* Data (Calendário Nativo) */}
                              <div>
                                  <label className="block text-xs font-bold text-gray-600 mb-1.5 ml-1">Data</label>
                                  <div className="relative">
                                      <input 
                                        type="date" 
                                        required
                                        min={new Date().toISOString().split('T')[0]} // Impede datas passadas
                                        className="w-full px-3 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm font-medium text-gray-700 shadow-sm"
                                        value={acceptForm.serviceDate}
                                        onChange={e => setAcceptForm({...acceptForm, serviceDate: e.target.value})}
                                      />
                                  </div>
                              </div>
                              
                              {/* Horário */}
                              <div>
                                  <label className="block text-xs font-bold text-gray-600 mb-1.5 ml-1">Horário</label>
                                  <input 
                                    type="time" 
                                    required
                                    className="w-full px-3 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm font-medium text-gray-700 shadow-sm"
                                    value={acceptForm.serviceTime}
                                    onChange={e => setAcceptForm({...acceptForm, serviceTime: e.target.value})}
                                  />
                              </div>

                              {/* Endereço */}
                              <div className="col-span-2">
                                  <label className="block text-xs font-bold text-gray-600 mb-1.5 ml-1">Local de Atendimento</label>
                                  <div className="relative">
                                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                          <MapPin className="w-4 h-4 text-gray-400" />
                                      </div>
                                      <input 
                                        type="text" 
                                        required
                                        placeholder="Rua, Número, Bairro..."
                                        className="w-full pl-9 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm transition-all shadow-sm"
                                        value={acceptForm.serviceAddress}
                                        onChange={e => setAcceptForm({...acceptForm, serviceAddress: e.target.value})}
                                      />
                                  </div>
                              </div>

                              {/* Observações */}
                              <div className="col-span-2">
                                  <label className="block text-xs font-bold text-gray-600 mb-1.5 ml-1">Anotações Pessoais (Opcional)</label>
                                  <textarea 
                                    rows={2}
                                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm resize-none transition-all shadow-sm placeholder-gray-400"
                                    placeholder="Lembretes para você mesma..."
                                    value={acceptForm.providerComments}
                                    onChange={e => setAcceptForm({...acceptForm, providerComments: e.target.value})}
                                  />
                              </div>
                          </div>
                      </div>
                  </form>
                  
                  {/* Footer Fixo */}
                  <div className="p-8 pt-4 bg-white border-t border-gray-50 mt-auto">
                      <Button 
                          onClick={handleConfirmAccept}
                          isLoading={processingId === gigToAccept.id}
                          className="w-full bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-200 py-4 rounded-xl font-bold text-lg transition-all transform hover:-translate-y-0.5"
                      >
                          Confirmar e Agendar
                      </Button>
                  </div>
              </div>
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
