
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { User, Review } from '../types';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { ChatModal } from '../components/ChatModal';
import { 
  Users, MapPin, CheckCircle, Star, MessageCircle, 
  Briefcase, Search, X, MessageSquare, ShieldCheck, ShieldAlert, Check, ArrowLeft, Heart, Sparkles 
} from 'lucide-react';

export const Network: React.FC = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Chat States
  const [activeChat, setActiveChat] = useState<{ id: string, title: string, receiverId: string } | null>(null);

  // Review Modal State
  const [reviewModalUser, setReviewModalUser] = useState<User | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const unsub = api.onUserChange((u) => {
      if (u) {
        setCurrentUser(u);
        loadUsers(u.tipo);
      } else {
        navigate('/login');
      }
    });
    return () => unsub();
  }, [navigate]);

  const loadUsers = async (myType: string) => {
    try {
        setLoading(true);
        const data = await api.getNetworkUsers(myType as any);
        setUsers(data);
        setFilteredUsers(data);
    } catch (e) {
        console.error("Erro ao carregar rede:", e);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filtered = users.filter(u => 
        u.nome.toLowerCase().includes(term) || 
        u.cidade.toLowerCase().includes(term) ||
        (u.categories && u.categories.some(c => c.toLowerCase().includes(term))) ||
        (u.profissao && u.profissao.toLowerCase().includes(term)) // Filtrar também por profissão
    );
    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  const handleSendMessage = async (targetUser: User) => {
      if (!currentUser) return;
      try {
          const chatId = await api.chat.createDirectChat(currentUser.id, targetUser.id, targetUser.nome);
          setActiveChat({
              id: chatId,
              title: targetUser.nome,
              receiverId: targetUser.id
          });
      } catch (e) {
          alert("Erro ao iniciar conversa.");
      }
  };

  const openReviewModal = async (targetUser: User) => {
      setReviewModalUser(targetUser);
      setNewRating(5);
      setNewComment('');
      setReviewsLoading(true); 
      setReviews([]); 
      try {
          const loadedReviews = await api.getUserReviews(targetUser.id);
          setReviews(loadedReviews);
      } catch (e) { 
          setReviews([]); 
      } finally {
          setReviewsLoading(false); 
      }
  };

  const handleSubmitReview = async () => {
      if (!reviewModalUser || !newComment.trim()) return;
      setSubmittingReview(true);
      try {
          const result = await api.submitUserReview(reviewModalUser.id, newRating, newComment);
          
          const updatedReviews = await api.getUserReviews(reviewModalUser.id);
          setReviews(updatedReviews);
          setNewComment('');
          
          setReviewModalUser(prev => prev ? {
              ...prev,
              rating: result.newRating,
              review_count: result.newCount
          } : null);

          setUsers(prevUsers => prevUsers.map(u => 
              u.id === reviewModalUser.id 
              ? { ...u, rating: result.newRating, review_count: result.newCount }
              : u
          ));

          alert("Avaliação enviada com sucesso!");
      } catch (e) {
          alert("Erro ao enviar avaliação.");
      } finally {
          setSubmittingReview(false);
      }
  };

  const renderStars = (rating: number) => {
      return (
          <div className="flex items-center text-yellow-400">
              {[1,2,3,4,5].map(star => (
                  <Star 
                    key={star} 
                    className={`w-3.5 h-3.5 ${star <= Math.round(rating) ? 'fill-current' : 'text-gray-300'}`} 
                  />
              ))}
              <span className="ml-1 text-gray-500 text-xs font-bold">
                  {rating > 0 ? rating.toFixed(1) : 'Novo'}
              </span>
          </div>
      );
  };

  if (!currentUser) return null;

  // BLOQUEIO DE SEGURANÇA PARA REDE
  if (currentUser.verification_status !== 'verified') {
     return (
         <div className="max-w-3xl mx-auto py-12 px-4 text-center">
             <div className="bg-white rounded-2xl shadow-xl border border-red-100 p-8">
                 <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                     <ShieldAlert className="w-10 h-10" />
                 </div>
                 <h2 className="text-2xl font-bold text-gray-900 mb-4">Verificação Necessária</h2>
                 <p className="text-gray-600 mb-8 max-w-md mx-auto">
                     Para garantir a segurança da comunidade, o acesso à Rede de Conexões é exclusivo para usuários com identidade verificada.
                 </p>
                 <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button onClick={() => navigate('/start')} variant="outline">
                        Voltar ao Menu
                    </Button>
                    <Button onClick={() => navigate('/verification')}>
                        Realizar Verificação Agora
                    </Button>
                 </div>
             </div>
         </div>
     );
  }

  return (
    <div className="max-w-7xl mx-auto pb-12">
       
       {/* BOTÃO VOLTAR NO TOPO */}
       <div className="pt-6 mb-2">
            <button 
                onClick={() => navigate('/start')}
                className="group flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium px-2 py-2 rounded-lg hover:bg-gray-100"
            >
                <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                Voltar para o Menu
            </button>
       </div>

       {/* HEADER */}
       <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-pink-100 pb-8">
           <div>
               <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
                   <div className="bg-brand-100 p-2 rounded-xl text-brand-600">
                        <Users className="w-8 h-8" />
                   </div>
                   Comunidade Tramppa
               </h1>
               <p className="text-gray-500 mt-2 text-lg">
                   {currentUser.tipo === 'prestador' 
                    ? "Conecte-se com novas clientes e fortaleça sua rede de apoio." 
                    : "Descubra mulheres talentosas prontas para te atender."}
               </p>
           </div>
           
           <div className="relative w-full md:w-96 group">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
               </div>
               <input 
                 type="text" 
                 placeholder="Busque por nome, cidade ou talento..." 
                 className="block w-full pl-10 pr-4 py-3 border border-pink-200 rounded-2xl leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent shadow-sm transition-shadow"
                 value={searchTerm}
                 onChange={e => setSearchTerm(e.target.value)}
               />
           </div>
       </div>

       {/* GRID DE USUÁRIOS */}
       {loading ? (
           <div className="text-center py-20">
               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600 mx-auto"></div>
               <p className="mt-4 text-gray-500 font-medium">Buscando conexões...</p>
           </div>
       ) : filteredUsers.length === 0 ? (
           <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-pink-200">
               <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-pink-300 fill-current" />
               </div>
               <h3 className="text-lg font-bold text-gray-900">Nenhuma parceira encontrada</h3>
               <p className="text-gray-500 mt-1">Tente buscar por outro termo, amiga.</p>
           </div>
       ) : (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
               {filteredUsers.map(user => {
                   const isVerified = user.verification_status === 'verified';
                   return (
                       <div key={user.id} className="bg-white rounded-3xl border border-pink-50 shadow-sm hover:shadow-xl hover:border-pink-200 transition-all duration-300 flex flex-col group h-full overflow-hidden">
                           
                           {/* Decorative Header */}
                           <div className="h-24 bg-gradient-to-r from-brand-100 to-pink-50"></div>
                           
                           {/* Avatar & Badge */}
                           <div className="px-6 -mt-12 flex justify-center mb-3">
                               <div className="relative">
                                   <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-white flex items-center justify-center overflow-hidden">
                                       {user.photo ? (
                                           <img src={user.photo} alt={user.nome} className="w-full h-full object-cover" />
                                       ) : (
                                           <span className="text-3xl font-bold text-gray-300">{user.nome.charAt(0)}</span>
                                       )}
                                   </div>
                                   
                                   {/* SELO MODERNO (Icon Only - Colorido) */}
                                   {isVerified ? (
                                       <div className="absolute bottom-1 right-1 bg-green-500 text-white p-1.5 rounded-full border-4 border-white shadow-sm flex items-center justify-center transform group-hover:scale-110 transition-transform" title="Conta Verificada">
                                           <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                       </div>
                                   ) : (
                                       <div className="absolute bottom-1 right-1 bg-red-500 text-white p-1.5 rounded-full border-4 border-white shadow-sm flex items-center justify-center transform group-hover:scale-110 transition-transform" title="Não Verificado">
                                           <ShieldAlert className="w-3.5 h-3.5" />
                                       </div>
                                   )}
                               </div>
                           </div>
                           
                           {/* Content */}
                           <div className="px-6 pb-6 flex-1 flex flex-col items-center text-center">
                               <h3 className="text-lg font-bold text-gray-900 line-clamp-1 w-full" title={user.nome}>
                                   {user.nome}
                               </h3>
                               
                               {/* Exibe Profissão ou Categoria ou Tipo */}
                               {(user.tipo === 'prestador' || user.profissao) && (
                                   <div className="mt-1 mb-2">
                                       <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-pink-50 text-pink-600 border border-pink-100 uppercase tracking-wide">
                                           <Briefcase className="w-3 h-3 mr-1" />
                                           {user.profissao || user.categories?.[0] || 'Profissional'}
                                       </span>
                                   </div>
                               )}

                               <div className="flex items-center text-sm text-gray-500 mb-3 gap-1">
                                   <MapPin className="w-3.5 h-3.5 text-gray-400" />
                                   <span className="truncate max-w-[180px]">{user.cidade}</span>
                               </div>

                               <div className="mb-4 bg-gray-50 rounded-xl py-2 px-4 w-full cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => openReviewModal(user)}>
                                   <div className="flex items-center justify-center gap-2">
                                       {renderStars(user.rating || 0)}
                                       <span className="text-xs text-gray-400 font-medium">({user.review_count || 0})</span>
                                   </div>
                               </div>

                               {/* Bio Preview */}
                               <div className="w-full flex-1 min-h-[40px] flex items-center justify-center">
                                    <p className="text-xs text-gray-500 italic line-clamp-2 px-2 bg-gray-50 p-2 rounded-lg w-full">
                                        {user.descricao_profissional ? `"${user.descricao_profissional}"` : "Visite o perfil para saber mais sobre mim."}
                                    </p>
                               </div>
                           </div>

                           {/* Ações */}
                           <div className="p-4 border-t border-pink-50 bg-white flex gap-3">
                               <button 
                                   onClick={() => openReviewModal(user)}
                                   className="flex-1 py-2.5 text-xs font-bold text-gray-600 bg-white border border-gray-200 hover:border-brand-200 hover:text-brand-600 rounded-xl transition-all shadow-sm"
                               >
                                   Ver Perfil
                               </button>
                               <button 
                                   onClick={() => handleSendMessage(user)}
                                   className="flex-1 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5"
                               >
                                   <MessageCircle className="w-3.5 h-3.5" /> Mandar Oi
                               </button>
                           </div>
                       </div>
                   );
               })}
           </div>
       )}

       {/* CHAT MODAL */}
       {activeChat && currentUser && (
           <ChatModal 
               gigId={activeChat.id}
               gigTitle={activeChat.title}
               currentUser={currentUser}
               receiverId={activeChat.receiverId}
               onClose={() => setActiveChat(null)}
           />
       )}

       {/* REVIEW / PROFILE MODAL */}
       {reviewModalUser && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
               <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col relative animate-in zoom-in-95 ring-1 ring-white/20">
                   <button 
                       onClick={() => setReviewModalUser(null)}
                       className="absolute top-4 right-4 bg-white/80 hover:bg-gray-100 p-2 rounded-full transition-colors z-10 shadow-sm"
                   >
                       <X className="w-5 h-5 text-gray-600" />
                   </button>

                   {/* Header Moderno do Modal */}
                   <div className="relative bg-gradient-to-br from-brand-600 to-brand-800 text-white p-8 overflow-hidden">
                       <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                       <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-32 h-32 bg-black/10 rounded-full blur-2xl"></div>
                       
                       <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                           <div className="relative">
                                <div className="w-24 h-24 rounded-full border-4 border-white/30 shadow-xl bg-white flex items-center justify-center overflow-hidden">
                                        {reviewModalUser.photo ? (
                                            <img src={reviewModalUser.photo} className="w-full h-full object-cover" alt="" />
                                        ) : (
                                            <span className="font-bold text-3xl text-gray-300">{reviewModalUser.nome.charAt(0)}</span>
                                        )}
                                </div>
                                {/* Badge no Modal (Colorido) */}
                                {reviewModalUser.verification_status === 'verified' ? (
                                    <div className="absolute bottom-0 right-0 bg-green-500 text-white p-1.5 rounded-full border-4 border-brand-700 shadow-lg" title="Verificado">
                                        <Check className="w-5 h-5" strokeWidth={3} />
                                    </div>
                                ) : (
                                    <div className="absolute bottom-0 right-0 bg-red-500 text-white p-1.5 rounded-full border-4 border-brand-700 shadow-lg" title="Não Verificado">
                                        <ShieldAlert className="w-5 h-5" />
                                    </div>
                                )}
                           </div>
                           
                           <div className="text-center md:text-left">
                               <h2 className="text-3xl font-bold text-white mb-1">{reviewModalUser.nome}</h2>
                               
                               <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-brand-100 text-sm mb-3">
                                   {/* Exibe Profissão também no Modal */}
                                   {(reviewModalUser.tipo === 'prestador' || reviewModalUser.profissao) && (
                                       <span className="bg-white/20 px-3 py-1 rounded-full font-semibold border border-white/10 uppercase tracking-wide">
                                           {reviewModalUser.profissao || reviewModalUser.categories?.join(', ') || 'Prestador'}
                                       </span>
                                   )}
                                   <div className="flex items-center">
                                       <MapPin className="w-4 h-4 mr-1" />
                                       {reviewModalUser.cidade}
                                   </div>
                               </div>
                               
                               <div className="flex items-center justify-center md:justify-start gap-2">
                                    <div className="flex text-yellow-400">
                                        {[1,2,3,4,5].map(s => (
                                            <Star key={s} className={`w-4 h-4 ${s <= Math.round(reviewModalUser.rating || 0) ? 'fill-current' : 'text-brand-900/30'}`} />
                                        ))}
                                    </div>
                                    <span className="font-bold text-white">{reviewModalUser.rating?.toFixed(1) || '0.0'}</span>
                                    <span className="text-brand-200 text-xs">({reviewModalUser.review_count || 0} avaliações)</span>
                               </div>
                           </div>
                       </div>
                   </div>

                   <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                       
                       {/* Lista de Avaliações */}
                       <div className="mb-8">
                           <h3 className="font-bold text-gray-900 mb-4 flex items-center text-lg">
                               <MessageSquare className="w-5 h-5 mr-2 text-brand-600" />
                               Comentários ({reviews.length})
                           </h3>
                           
                           {reviewsLoading ? (
                               <div className="flex flex-col items-center justify-center py-10">
                                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
                                   <p className="text-gray-500 text-sm mt-2">Carregando opiniões...</p>
                               </div>
                           ) : (
                               <div className="space-y-4">
                                   {reviews.length === 0 ? (
                                       <div className="text-center py-8 bg-white rounded-2xl border border-gray-200 shadow-sm">
                                           <p className="text-gray-500 italic">Este usuário ainda não possui avaliações.</p>
                                           <p className="text-sm text-gray-400 mt-1">Seja o primeiro a avaliar!</p>
                                       </div>
                                   ) : (
                                       reviews.map((rev, idx) => (
                                           <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                                               <div className="flex justify-between items-start mb-3">
                                                   <div className="flex items-center">
                                                       <div className="w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600 mr-2 border border-white shadow-sm">
                                                           {rev.authorName.charAt(0)}
                                                       </div>
                                                       <div>
                                                           <span className="font-bold text-sm text-gray-900 block">{rev.authorName}</span>
                                                           <span className="text-[10px] text-gray-400 block">
                                                               {rev.createdAt?.seconds ? new Date(rev.createdAt.seconds * 1000).toLocaleDateString() : 'Data desconhecida'}
                                                           </span>
                                                       </div>
                                                   </div>
                                                   <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-lg text-yellow-600 border border-yellow-100">
                                                       <Star className="w-3 h-3 fill-current mr-1" />
                                                       <span className="text-xs font-bold">{rev.rating.toFixed(1)}</span>
                                                   </div>
                                               </div>
                                               <p className="text-sm text-gray-600 leading-relaxed bg-gray-50/50 p-3 rounded-xl">
                                                   "{rev.comment}"
                                               </p>
                                           </div>
                                       ))
                                   )}
                               </div>
                           )}
                       </div>

                       {/* Formulário de Avaliação */}
                       <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg ring-1 ring-black/5">
                           <h3 className="font-bold text-brand-800 text-sm mb-4 flex items-center uppercase tracking-wide">
                               <Heart className="w-4 h-4 mr-2 fill-brand-800" /> Deixar um elogio
                           </h3>
                           <div className="flex gap-2 mb-4 justify-center sm:justify-start">
                               {[1,2,3,4,5].map(star => (
                                   <button 
                                       key={star} 
                                       onClick={() => setNewRating(star)} 
                                       className="focus:outline-none transform hover:scale-110 transition-transform p-1"
                                   >
                                       <Star className={`w-8 h-8 ${star <= newRating ? 'text-yellow-400 fill-current drop-shadow-sm' : 'text-gray-200'}`} />
                                   </button>
                               ))}
                           </div>
                           <textarea 
                               className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-400 text-sm mb-4 min-h-[100px] bg-gray-50 focus:bg-white transition-colors"
                               placeholder={`Como foi sua experiência com a ${reviewModalUser.nome}?`}
                               value={newComment}
                               onChange={e => setNewComment(e.target.value)}
                           />
                           <div className="flex justify-end">
                               <Button onClick={handleSubmitReview} isLoading={submittingReview} disabled={!newComment.trim()} className="w-full sm:w-auto shadow-md">
                                   Publicar Avaliação
                               </Button>
                           </div>
                       </div>
                   </div>
                   
                   <div className="p-4 border-t border-gray-200 bg-white flex justify-end">
                       <Button onClick={() => handleSendMessage(reviewModalUser)} className="w-full md:w-auto shadow-lg flex items-center justify-center">
                           <MessageCircle className="w-4 h-4 mr-2" /> Mandar Oi
                       </Button>
                   </div>
               </div>
           </div>
       )}
    </div>
  );
};
