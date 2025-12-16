
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { ProviderSearchResult, User } from '../types';
import { Star, MapPin, MessageCircle, Lock, Trophy, Medal, Award, ArrowLeft } from 'lucide-react';
import { Button } from '../components/Button';
import { useNavigate } from 'react-router-dom';

export const TopProviders: React.FC = () => {
  const navigate = useNavigate();
  const userString = localStorage.getItem('ab_user');
  const user: User | null = userString ? JSON.parse(userString) : null;
  
  const [providers, setProviders] = useState<ProviderSearchResult[]>([]);
  const [loading, setLoading] = useState(true);

  // Verifica se é assinante ativo
  const isSubscriber = user?.subscription_status === 'active';

  useEffect(() => {
    const loadTop = async () => {
      try {
        const data = await api.getTopProviders();
        setProviders(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadTop();
  }, []);

  const handleSubscribe = () => {
    window.location.href = 'https://mpago.la/2Lwt6Xj';
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="w-8 h-8 text-yellow-500 drop-shadow-sm" />; // 1º - Ouro
    if (index === 1) return <Medal className="w-8 h-8 text-gray-400 drop-shadow-sm" />;   // 2º - Prata
    if (index === 2) return <Medal className="w-8 h-8 text-amber-700 drop-shadow-sm" />;  // 3º - Bronze
    return <span className="text-xl font-bold text-gray-400">#{index + 1}</span>;
  };

  const getCardStyle = (index: number) => {
    if (index === 0) return "border-yellow-400 shadow-yellow-100 bg-gradient-to-br from-white to-yellow-50";
    if (index === 1) return "border-gray-300 shadow-gray-100 bg-gradient-to-br from-white to-gray-50";
    if (index === 2) return "border-amber-600 shadow-amber-50 bg-gradient-to-br from-white to-orange-50";
    return "border-gray-100 bg-white";
  };

  if (!user) return <div className="p-8 text-center">Faça login para ver esta página.</div>;

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="flex items-center mb-8 gap-4">
        <Button variant="outline" onClick={() => navigate('/search')} className="px-3">
            <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-2">
                <Award className="text-brand-600 w-8 h-8" />
                Top 30 Prestadores do Mês
            </h1>
            <p className="text-gray-500">
                Os profissionais mais bem avaliados e confiáveis da plataforma.
            </p>
        </div>
      </div>

      <div className="relative min-h-[500px]">
        {/* BLOQUEIO PARA NÃO ASSINANTES */}
        {!isSubscriber && (
            <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center rounded-3xl border border-gray-100 shadow-2xl">
                <div className="bg-red-100 p-6 rounded-full mb-6 animate-bounce">
                    <Lock className="w-12 h-12 text-red-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Conteúdo Exclusivo para Assinantes</h2>
                <p className="text-lg text-gray-600 max-w-lg mb-8">
                    A lista dos Top 30 Prestadores oferece maior segurança na contratação e destaca a elite da plataforma. Assine agora para desbloquear.
                </p>
                <Button 
                    onClick={handleSubscribe} 
                    className="px-8 py-4 text-lg bg-green-600 hover:bg-green-700 shadow-xl transform hover:-translate-y-1 transition-all"
                >
                    Desbloquear Top Prestadores
                </Button>
            </div>
        )}

        {loading ? (
            <div className="text-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600 mx-auto"></div>
                <p className="mt-4 text-gray-500">Calculando ranking...</p>
            </div>
        ) : (
            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${!isSubscriber ? 'filter blur-sm select-none' : ''}`}>
                {providers.map((provider, index) => (
                    <div 
                        key={provider.id} 
                        className={`relative rounded-2xl p-6 border-2 shadow-lg transition-transform hover:-translate-y-1 ${getCardStyle(index)}`}
                    >
                        {/* Rank Badge */}
                        <div className="absolute -top-4 -right-4 bg-white p-2 rounded-full shadow-md border border-gray-100">
                            {getRankIcon(index)}
                        </div>

                        <div className="flex items-center gap-4 mb-4">
                             <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-sm bg-gray-200 shrink-0">
                                {provider.photo ? (
                                    <img src={provider.photo} alt={provider.nome} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-brand-100 text-brand-600 font-bold text-xl">
                                        {provider.nome.substring(0, 2)}
                                    </div>
                                )}
                             </div>
                             <div>
                                 <h3 className="font-bold text-gray-900 leading-tight">{provider.nome}</h3>
                                 <div className="flex items-center text-sm text-gray-500 mt-1">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {provider.cidade}
                                 </div>
                             </div>
                        </div>

                        <div className="flex justify-between items-center bg-white/50 p-3 rounded-lg">
                             <div className="flex items-center text-yellow-500 font-bold">
                                 <Star className="w-5 h-5 fill-current mr-1" />
                                 {provider.rating.toFixed(1)}
                             </div>
                             <div className="text-sm text-gray-500 flex items-center">
                                 <MessageCircle className="w-4 h-4 mr-1" />
                                 {provider.reviews?.length || 0} avaliações
                             </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-200/50">
                            <p className="text-sm text-gray-600 italic line-clamp-2">
                                "{provider.reviews?.[0]?.comment || "Profissional altamente recomendado pela comunidade."}"
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};
