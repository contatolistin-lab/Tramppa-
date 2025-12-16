
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User } from '../types';
import { Button } from '../components/Button';
import { 
  Megaphone, MessageSquare, AlertTriangle, Send, ArrowLeft, 
  CheckCircle, ShieldCheck, XCircle, Heart, Lightbulb, Frown, Sparkles, Smile,
  User as UserIcon
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Feedback: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Form State
  const [type, setType] = useState<'sugestao' | 'reclamacao'>('sugestao');
  const [target, setTarget] = useState<'plataforma' | 'prestador' | 'contratante'>('plataforma');
  const [targetName, setTargetName] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    const unsub = api.onUserChange((u) => {
      if (u) setUser(u);
      else navigate('/login');
    });
    return () => unsub();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !content.trim()) return;
    setErrorMsg(null);

    // Sanitização básica
    const cleanContent = content.replace(/<[^>]*>?/gm, '');
    if (cleanContent.length > 1000) {
        alert("O texto não pode exceder 1000 caracteres, querida.");
        return;
    }

    setLoading(true);
    try {
        await api.feedback.create({
            userId: user.id,
            userType: user.tipo,
            type,
            target,
            targetName: targetName.trim(),
            content: cleanContent
        });
        setSuccess(true);
        // Reset form states
        setContent('');
        setTargetName('');
        setTarget('plataforma');
        setType('sugestao');
    } catch (error: any) {
        console.error("Erro ao enviar feedback", error);
        setErrorMsg(error.message || "Tivemos um probleminha ao enviar. Tente novamente.");
    } finally {
        setLoading(false);
    }
  };

  const handleReset = () => {
      setSuccess(false);
      setErrorMsg(null);
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto pb-12 px-4">
      
      <div className="mb-6 pt-4">
        <button 
            onClick={() => navigate('/start')}
            className="group flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium px-4 py-2 rounded-xl hover:bg-white bg-transparent border border-transparent hover:border-gray-200"
        >
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Voltar ao Menu
        </button>
      </div>

      <div className="text-center mb-10">
         <div className="inline-flex items-center justify-center p-3 bg-pink-50 rounded-full mb-4 shadow-sm">
            <Heart className="w-8 h-8 text-brand-500 fill-current" />
         </div>
         <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Estamos aqui por você
         </h1>
         <p className="text-gray-500 mt-3 max-w-lg mx-auto text-lg leading-relaxed">
            Este é o nosso <span className="text-brand-600 font-bold">Canal de Escuta</span>. Sinta-se segura para enviar sugestões, elogios ou relatar qualquer problema.
         </p>
      </div>

      {success ? (
          <div className="bg-white rounded-3xl shadow-xl border border-pink-100 p-10 text-center animate-in zoom-in-95 duration-500 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-300 to-pink-300"></div>
              
              <div className="w-24 h-24 bg-brand-50 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce shadow-sm">
                  <Sparkles className="w-12 h-12" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Mensagem Recebida com Carinho!</h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                  Obrigada por falar com a gente. Nossa equipe (formada por mulheres) vai ler sua mensagem com toda a atenção que você merece.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Button onClick={() => navigate('/start')} variant="outline" className="rounded-xl border-2">
                      Voltar ao Início
                  </Button>
                  <Button onClick={handleReset} className="rounded-xl shadow-lg shadow-brand-200">
                      Enviar Outra Mensagem
                  </Button>
              </div>
          </div>
      ) : (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
             {/* Header do Form */}
             <div className="bg-gradient-to-r from-brand-50 to-pink-50 px-8 py-6 border-b border-pink-100 flex items-center justify-between">
                 <div>
                    <h2 className="text-lg font-bold text-gray-900 flex items-center">
                        <MessageSquare className="w-5 h-5 mr-2 text-brand-600" />
                        Escreva sua mensagem
                    </h2>
                    <p className="text-xs text-gray-500 mt-1 flex items-center">
                        <ShieldCheck className="w-3 h-3 mr-1 text-green-500" /> Seus dados estão seguros e o envio é confidencial.
                    </p>
                 </div>
             </div>

             <div className="p-6 md:p-8">
                {errorMsg && (
                    <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-100 rounded-2xl flex items-center animate-pulse text-sm font-medium">
                        <XCircle className="w-5 h-5 mr-2 shrink-0" />
                        {errorMsg}
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-8">
                    
                    {/* Seleção de Tipo */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-3 ml-1">Sobre o que você quer falar?</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <label 
                                className={`cursor-pointer rounded-2xl p-4 border-2 transition-all flex items-center gap-4 group ${
                                    type === 'sugestao' 
                                    ? 'bg-blue-50 border-blue-200 shadow-sm' 
                                    : 'bg-white border-gray-100 hover:border-blue-100 hover:bg-gray-50'
                                }`}
                            >
                                <input type="radio" name="type" value="sugestao" checked={type === 'sugestao'} onChange={() => setType('sugestao')} className="sr-only" />
                                <div className={`p-3 rounded-full ${type === 'sugestao' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-400'}`}>
                                    <Lightbulb className="w-6 h-6" />
                                </div>
                                <div>
                                    <span className={`block font-bold text-sm ${type === 'sugestao' ? 'text-blue-800' : 'text-gray-700'}`}>Dar uma Ideia</span>
                                    <span className="text-xs text-gray-500">Sugestão ou Elogio</span>
                                </div>
                            </label>

                            <label 
                                className={`cursor-pointer rounded-2xl p-4 border-2 transition-all flex items-center gap-4 group ${
                                    type === 'reclamacao' 
                                    ? 'bg-red-50 border-red-200 shadow-sm' 
                                    : 'bg-white border-gray-100 hover:border-red-100 hover:bg-gray-50'
                                }`}
                            >
                                <input type="radio" name="type" value="reclamacao" checked={type === 'reclamacao'} onChange={() => setType('reclamacao')} className="sr-only" />
                                <div className={`p-3 rounded-full ${type === 'reclamacao' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-400 group-hover:bg-red-50 group-hover:text-red-400'}`}>
                                    <Frown className="w-6 h-6" />
                                </div>
                                <div>
                                    <span className={`block font-bold text-sm ${type === 'reclamacao' ? 'text-red-800' : 'text-gray-700'}`}>Relatar Problema</span>
                                    <span className="text-xs text-gray-500">Algo não saiu bem</span>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Seleção de Alvo */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">O assunto envolve:</label>
                        <div className="relative">
                            <select 
                                value={target} 
                                onChange={(e: any) => setTarget(e.target.value)}
                                className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-brand-400 focus:outline-none focus:bg-white text-gray-700 font-medium transition-colors cursor-pointer"
                            >
                                <option value="plataforma">🖥️ O Aplicativo / Plataforma</option>
                                <option value="prestador">👩‍🔧 Uma Prestadora de Serviço</option>
                                <option value="contratante">👩‍💼 Uma Cliente / Contratante</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                            </div>
                        </div>
                    </div>

                    {/* Campo Condicional de Nome */}
                    {(target === 'prestador' || target === 'contratante') && (
                        <div className="animate-in fade-in slide-in-from-top-2 bg-yellow-50 p-5 rounded-2xl border border-yellow-100">
                            <label className="block text-sm font-bold text-yellow-800 mb-1 flex items-center">
                                <UserIcon className="w-4 h-4 mr-2" /> Quem é a usuária? (Opcional)
                            </label>
                            <p className="text-xs text-yellow-600 mb-3 opacity-80">Isso nos ajuda a identificar o caso mais rápido.</p>
                            <input 
                                type="text" 
                                value={targetName}
                                onChange={(e) => setTargetName(e.target.value)}
                                placeholder="Digite o nome dela aqui..."
                                className="w-full border-yellow-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-yellow-400 focus:outline-none bg-white text-gray-900 placeholder-gray-400 shadow-sm"
                            />
                        </div>
                    )}

                    {/* Conteúdo */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Conte pra gente os detalhes</label>
                        <textarea 
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder={type === 'sugestao' ? "Adoraríamos ouvir suas ideias..." : "Descreva o que aconteceu..."}
                            rows={6}
                            maxLength={1000}
                            required
                            className="w-full border-gray-200 bg-gray-50 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-brand-400 focus:outline-none focus:bg-white resize-none text-gray-700 placeholder-gray-400 transition-all leading-relaxed shadow-inner"
                        />
                        <div className="text-right mt-2">
                            <span className="text-xs font-bold text-brand-300 bg-brand-50 px-2 py-1 rounded-lg">
                                {content.length}/1000
                            </span>
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button type="submit" isLoading={loading} className="w-full py-4 text-lg font-bold shadow-lg shadow-brand-200 rounded-2xl hover:scale-[1.02] transition-transform">
                            <Send className="w-5 h-5 mr-2" /> Enviar Mensagem
                        </Button>
                    </div>
                </form>
             </div>
          </div>
      )}
    </div>
  );
};
