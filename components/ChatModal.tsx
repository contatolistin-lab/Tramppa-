import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { ChatMessage, User, ServiceRequest } from '../types';
import { X, Send, Lock, CheckCircle, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ChatModalProps {
  gigId: number | string;
  gigTitle: string;
  currentUser: User;
  receiverId: string;
  onClose: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({ gigId, gigTitle, currentUser, receiverId, onClose }) => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatStatus, setChatStatus] = useState<'open' | 'in_progress' | 'completed' | 'cancelled'>('open');
  const [gigDetails, setGigDetails] = useState<ServiceRequest | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sanitizeInput = (text: string) => {
      return text.replace(/<[^>]*>?/gm, '');
  };

  useEffect(() => {
    const idStr = String(gigId);
    
    // 1. Marca notificações como lidas
    if (currentUser.id) api.notifications.markAsRead(currentUser.id, idStr);

    // 2. Busca detalhes atualizados do Pedido
    const fetchGigDetails = async () => {
        const details = await api.getGig(idStr);
        if (details) {
            setGigDetails(details);
            if (details.status) setChatStatus(details.status as any);
        }
    };
    fetchGigDetails();

    // 3. Inscreve-se nas mensagens
    const unsubscribeMsgs = api.chat.subscribeToMessages(idStr, (msgs) => {
        setMessages(msgs);
        if (currentUser.id && msgs.length > 0) {
             const lastMsg = msgs[msgs.length - 1];
             if (lastMsg.receiverId === currentUser.id && !lastMsg.read) {
                 api.notifications.markAsRead(currentUser.id, idStr);
             }
        }
    });

    // 4. Inscreve-se no status do chat (Metadata)
    const unsubscribeMeta = api.chat.subscribeToChatMetadata(idStr, (data) => {
        if (data && data.status) {
            setChatStatus(data.status);
        }
    });

    return () => {
        unsubscribeMsgs();
        unsubscribeMeta();
    };
  }, [gigId, currentUser.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    let sanitizedText = sanitizeInput(newMessage);
    
    if (sanitizedText.length > 2000) {
        alert("Mensagem muito longa (limite 2000 caracteres).");
        return;
    }

    if (!sanitizedText.trim() || !currentUser.id) return;
    
    // Permite envio mesmo se cancelado ou concluído (Chat sempre aberto)
    
    try {
        await api.chat.sendMessage({
            gigId,
            senderId: currentUser.id,
            senderName: currentUser.nome,
            receiverId: receiverId,
            content: sanitizedText,
        });
        setNewMessage('');
    } catch (e) {
        console.error("Erro ao enviar mensagem", e);
        alert("Erro ao enviar mensagem. Verifique sua conexão.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
      }
  };

  const isCompleted = chatStatus === 'completed';
  const isCancelled = chatStatus === 'cancelled';
  
  // O chat nunca trava baseado em status, permitindo pós-venda ou resolução mesmo após cancelamento.
  const isLocked = false;
  
  // O banner visual aparece em ambos os casos para informar o status no final do chat
  const showStatusBanner = isCompleted || isCancelled;
  
  const isVerified = currentUser.verification_status === 'verified';
  
  return (
    <div id="chat-modal" className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm pointer-events-auto" onClick={onClose} />
      
      <div className="bg-white w-full sm:w-[500px] h-[80vh] sm:h-[600px] flex flex-col rounded-t-2xl sm:rounded-2xl shadow-2xl pointer-events-auto transform transition-transform duration-300 relative overflow-hidden">
        
        {/* Header */}
        <div className="chat-header flex items-center justify-between p-4 border-b border-gray-100 text-white rounded-t-2xl transition-colors bg-brand-600">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
                {gigTitle || 'Chat do Serviço'}
            </h3>
            <p className="text-xs text-white/80 flex items-center">
              {isLocked ? (
                  <><Lock className="w-3 h-3 mr-1" /> Chat encerrado</>
              ) : (
                  <><span className="w-2 h-2 bg-green-400 rounded-full mr-1.5 animate-pulse"></span> Online</>
              )}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
          </div>
        </div>

        <div className="chat-messages flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4" id="chat-messages">
          {messages.length === 0 && (
             <div className="text-center py-10 text-gray-400 text-sm">
                Envie uma mensagem para iniciar a negociação.<br/>
                Seus dados pessoais estão protegidos.
             </div>
          )}
          
          {messages.map((msg, index) => {
            const isMe = msg.senderId === currentUser.id;
            const isSystem = msg.system;

            if (isSystem) {
                return (
                    <div key={index} className="flex justify-center my-4 animate-in slide-in-from-bottom-2 duration-500">
                        <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-xl text-xs font-medium border border-blue-100 flex flex-col items-center text-center max-w-[90%] shadow-sm whitespace-pre-wrap leading-relaxed">
                            {msg.content}
                        </div>
                    </div>
                );
            }

            return (
              <div key={msg.id || index} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
                  isMe 
                    ? 'bg-brand-600 text-white rounded-tr-none' 
                    : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                }`}>
                  {!isMe && <div className="text-[10px] font-bold text-gray-400 mb-1">{msg.senderName}</div>}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-brand-200' : 'text-gray-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>
              </div>
            );
          })}
          
          {showStatusBanner && (
              <div className="flex justify-center my-6">
                  <div className={`px-4 py-2 rounded-full text-xs font-bold flex items-center ${isCompleted ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {isCompleted ? <CheckCircle className="w-4 h-4 mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
                      {isCompleted ? 'Serviço Concluído' : 'Serviço Cancelado'}
                  </div>
              </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {isVerified ? (
          <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100">
            <div className="flex gap-2">
              <textarea
                id="chat-input"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={2000}
                placeholder={isLocked ? "Chat encerrado." : "Digite sua mensagem..."}
                disabled={isLocked}
                rows={1}
                style={{ resize: 'none' }}
                className={`flex-1 border rounded-xl px-4 py-3 focus:outline-none transition-shadow ${
                    isLocked 
                    ? 'bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed' 
                    : 'bg-white border-gray-300 focus:ring-2 focus:ring-brand-500 text-gray-900 placeholder-gray-500'
                }`}
              />
              <button 
                id="chat-send-btn"
                type="submit" 
                disabled={!newMessage.trim() || isLocked}
                className={`text-white rounded-xl p-3 transition-colors shadow-md flex items-center justify-center aspect-square h-[50px] w-[50px] ${
                    isLocked 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-brand-600 hover:bg-brand-700'
                }`}
              >
                {isLocked ? <Lock className="w-5 h-5" /> : <Send className="w-5 h-5 ml-0.5" />}
              </button>
            </div>
            <div className="text-[10px] text-gray-400 mt-1 text-right px-2">
                {newMessage.length}/2000
            </div>
          </form>
        ) : (
          <div className="p-6 bg-red-50 border-t border-red-100 text-center">
              <div className="flex flex-col items-center justify-center">
                  <ShieldAlert className="w-6 h-6 text-red-600 mb-2" />
                  <p className="text-red-700 font-bold mb-1">Verificação Necessária</p>
                  <p className="text-red-600 text-sm mb-3">Você precisa verificar sua identidade para enviar mensagens.</p>
                  <button 
                    onClick={() => navigate('/verification')}
                    className="bg-red-600 hover:bg-red-700 text-white text-sm px-4 py-2 rounded-lg font-bold transition-colors"
                  >
                      Verificar Agora
                  </button>
              </div>
          </div>
        )}

      </div>
    </div>
  );
};