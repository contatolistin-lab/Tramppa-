
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ChatSession, User } from '../types';
import { MessageCircle, ArrowRight, ArrowLeft, Briefcase, CheckCircle, Heart, Sparkles } from 'lucide-react';
import { ChatModal } from '../components/ChatModal';
import { useNavigate } from 'react-router-dom';

export const Notifications: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatSession | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = api.onUserChange(u => {
      if (u) setUser(u);
      else navigate('/login');
    });
    return () => unsub();
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    const unsub = api.chat.subscribeToSessions(user.id, (data) => {
        setSessions(data);
    });
    return () => unsub();
  }, [user]);

  const handleAcceptGig = async (e: React.MouseEvent, session: ChatSession) => {
      e.stopPropagation(); // Impede abrir o chat ao clicar no botão
      
      if (!confirm("Confirmar aceitação deste serviço? Ele será movido para sua lista de 'Minha Agenda'.")) return;
      
      setProcessingId(String(session.gigId));
      try {
          await api.acceptGig(String(session.gigId));
      } catch (err: any) {
          alert(err.message || "Erro ao aceitar pedido.");
      } finally {
          setProcessingId(null);
      }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 pb-20">
      <div className="mb-6 pt-2">
        <button 
            onClick={() => navigate('/start')}
            className="group flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium px-4 py-2 rounded-xl hover:bg-white bg-transparent border border-transparent hover:border-gray-200"
        >
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Voltar ao Menu
        </button>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4 border-b border-pink-100 pb-6">
        <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                <div className="p-2 bg-brand-100 rounded-2xl text-brand-600 rotate-3">
                    <MessageCircle className="w-8 h-8" />
                </div>
                Minhas Mensagens
            </h1>
            <p className="text-gray-500 mt-2 text-lg">
                Fale com suas clientes e prestadoras com segurança e carinho.
            </p>
        </div>
        <div className="flex items-center gap-2">
            <span className="bg-brand-50 text-brand-600 px-4 py-2 rounded-xl text-sm font-bold border border-brand-100 shadow-sm flex items-center">
                <Heart className="w-4 h-4 mr-2 fill-brand-200" />
                {sessions.length} Conversas
            </span>
        </div>
      </div>

      <div className="space-y-4">
        {sessions.length === 0 ? (
          <div className="bg-white rounded-[2rem] p-16 text-center border-2 border-dashed border-pink-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-32 h-32 bg-pink-50 rounded-full blur-3xl"></div>
            
            <div className="w-24 h-24 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10 animate-bounce">
               <Heart className="w-10 h-10 text-pink-300 fill-current" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Sua caixa está tranquila...</h3>
            <p className="text-gray-500 max-w-sm mx-auto text-lg">
              Assim que você entrar em contato com alguém, a conversa aparecerá aqui com muito carinho.
            </p>
          </div>
        ) : (
          sessions.map((session) => {
            const isCompleted = session.status === 'completed';
            const inProgress = session.status === 'in_progress';
            const isCancelled = session.status === 'cancelled';
            const isOpen = session.status === 'open' || !session.status; 
            
            const isProvider = user.tipo === 'prestador';
            const amIOwner = session.ownerId === user.id;
            const showAcceptBtn = isProvider && isOpen && !amIOwner;
            
            const isProcessing = processingId === String(session.gigId);

            // Estilos Femininos e Suaves
            let statusBadge = null;
            let cardClasses = 'border-pink-100 hover:border-brand-300 hover:shadow-xl bg-white';
            
            if (inProgress) {
                statusBadge = (
                    <span className="bg-brand-50 text-brand-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border border-brand-200 flex items-center">
                        <Sparkles className="w-3 h-3 mr-1" /> Em Andamento
                    </span>
                );
                cardClasses = 'border-brand-200 bg-brand-50/10 shadow-sm';
            } else if (isCompleted) {
                statusBadge = (
                    <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border border-green-200 flex items-center">
                        <CheckCircle className="w-3 h-3 mr-1" /> Concluído
                    </span>
                );
                cardClasses = 'border-gray-200 bg-gray-50/50 opacity-90';
            } else if (isCancelled) {
                statusBadge = (
                    <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border border-red-200">
                        Cancelado
                    </span>
                );
                cardClasses = 'border-red-100 bg-red-50/20';
            } else {
                // Open
                statusBadge = (
                    <span className="bg-white text-gray-500 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border border-gray-200 shadow-sm">
                        Aberto
                    </span>
                );
            }

            return (
              <div 
                key={`${session.gigId}-${session.interlocutorId}`} 
                onClick={() => setSelectedChat(session)}
                className={`group relative rounded-[1.5rem] p-5 border transition-all duration-300 cursor-pointer flex flex-col sm:flex-row items-start sm:items-center gap-5 ${cardClasses}`}
              >
                {/* Avatar com Borda Decorativa */}
                <div className="relative shrink-0">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-white shadow-lg bg-white ring-1 ring-gray-100">
                        {session.interlocutorPhoto ? (
                            <img 
                                src={session.interlocutorPhoto} 
                                alt={session.interlocutorName} 
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-100 to-pink-50 text-brand-400">
                                <span className="font-bold text-2xl">{session.interlocutorName.charAt(0)}</span>
                            </div>
                        )}
                    </div>
                    {/* Status Dot */}
                    {!isCompleted && !isCancelled && (
                        <div className={`absolute bottom-1 right-1 w-4 h-4 border-2 border-white rounded-full shadow-sm ${inProgress ? 'bg-brand-500' : 'bg-green-400'}`}></div>
                    )}
                </div>

                {/* Conteúdo Central */}
                <div className="flex-1 min-w-0 w-full">
                    <div className="flex justify-between items-start mb-1">
                        <h3 className={`text-lg font-bold truncate pr-2 ${isCompleted ? 'text-gray-500' : 'text-gray-900 group-hover:text-brand-700 transition-colors'}`}>
                           {session.interlocutorName}
                        </h3>
                        <span className="text-xs font-medium text-gray-400 whitespace-nowrap">
                           {new Date(session.lastUpdate).toLocaleDateString()}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mb-3">
                        {statusBadge}
                        <span className="text-xs font-semibold text-gray-500 truncate max-w-[180px] bg-white px-2 py-1 rounded-lg border border-gray-100">
                            {session.gigTitle || `Pedido #${session.gigId}`}
                        </span>
                    </div>
                    
                    <p className={`text-sm truncate italic ${session.lastMessage ? 'text-gray-600' : 'text-gray-300'}`}>
                        "{session.lastMessage || 'Nenhuma mensagem ainda...'}"
                    </p>
                </div>

                {/* Ações */}
                <div className="w-full sm:w-auto flex flex-col items-end justify-center gap-2 mt-2 sm:mt-0" onClick={(e) => e.stopPropagation()}>
                    
                    {showAcceptBtn && (
                        <button 
                            onClick={(e) => handleAcceptGig(e, session)}
                            disabled={isProcessing}
                            className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-5 py-3 rounded-xl shadow-lg shadow-brand-200 flex items-center justify-center transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:transform-none"
                        >
                            {isProcessing ? 'Confirmando...' : <><Briefcase className="w-4 h-4 mr-2" /> Aceitar Pedido</>}
                        </button>
                    )}

                    {/* Seta Decorativa */}
                    {!showAcceptBtn && (
                        <div className="hidden sm:block p-3 rounded-full bg-transparent group-hover:bg-brand-50 text-gray-300 group-hover:text-brand-400 transition-all transform group-hover:translate-x-1">
                            <ArrowRight className="w-6 h-6" />
                        </div>
                    )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {selectedChat && user && (
        <ChatModal 
           gigId={selectedChat.gigId}
           gigTitle={selectedChat.gigTitle}
           currentUser={user}
           receiverId={selectedChat.interlocutorId}
           onClose={() => setSelectedChat(null)}
        />
      )}
    </div>
  );
};
