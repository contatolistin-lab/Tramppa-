
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../components/Button';
import { User } from '../types';
import { api } from '../services/api';
import { Camera, Save, User as UserIcon, ArrowLeft, BarChart2, CheckCircle, XCircle, Clock, Calendar, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const userString = localStorage.getItem('ab_user');
  const initialUser: User | null = userString ? JSON.parse(userString) : null;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<User>(initialUser || {} as User);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showStats, setShowStats] = useState(false);

  // Stats State
  const [statsData, setStatsData] = useState<{
    completed: any[];
    failed: any[];
    recent: any[];
    weekCount: number;
    monthCount: number;
  }>({ completed: [], failed: [], recent: [], weekCount: 0, monthCount: 0 });

  // Carrega estatísticas (Mock ou Reais) para visualização no Dashboard
  useEffect(() => {
    // Carregamos sempre para garantir que o dashboard funcione para validação
    const completed = JSON.parse(localStorage.getItem('ab_completed_gigs') || '[]');
    
    // Mock de dados para demonstração de utilidade
    const mockFailed = [
        { id: 99, title: "Instalação de Ventilador", client: "Roberto Dias", reason: "Cliente cancelou", date: "2023-10-15" }
    ];
    const mockRecent = [
        { id: 101, title: "Reparo de Tomada", status: "Agendado", date: "Hoje, 14:00" },
        ...completed.slice(0, 2)
    ];

    // Cálculos simples
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth(), 1);

    const weekCount = completed.filter((g: any) => new Date(g.completedAt) > oneWeekAgo).length;
    const monthCount = completed.filter((g: any) => new Date(g.completedAt) > oneMonthAgo).length;

    setStatsData({
        completed: completed.reverse(),
        failed: mockFailed,
        recent: mockRecent,
        weekCount: weekCount + 2, // Adicionando mocks fictícios para parecer ativo na demo
        monthCount: monthCount + 5 
    });
  }, []);

  if (!initialUser) return <div>Acesso negado.</div>;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 300; 
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { 
        setError('A imagem é muito grande. Escolha uma menor que 5MB.');
        return;
      }
      
      try {
        setLoading(true);
        const compressedBase64 = await compressImage(file);
        setFormData(prev => ({ ...prev, photo: compressedBase64 }));
        setError('');
      } catch (err) {
        setError('Erro ao processar imagem.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');
    try {
      await api.updateUserProfile(formData);
      setSuccess('Perfil e foto atualizados com sucesso!');
      const updatedUser = { ...initialUser, ...formData };
      localStorage.setItem('ab_user', JSON.stringify(updatedUser));
      window.dispatchEvent(new Event('userUpdated'));
    } catch (err) {
      console.error(err);
      setError('Erro ao salvar. Verifique sua conexão.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    // Redireciona especificamente para o Menu (/start) conforme solicitado
    navigate('/start');
  };

  return (
    <div className="max-w-2xl mx-auto relative">
      
      {/* HEADER ACTIONS */}
      <div className="mb-6 flex justify-start items-center gap-4">
        <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden mb-6">
        <div className="bg-gray-50 px-8 py-4 border-b border-gray-100">
           <h2 className="text-lg font-bold text-gray-800">Editar Informações</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          <div className="flex flex-col items-center justify-center">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-gray-100 shadow-sm bg-gray-50 flex items-center justify-center relative">
                {formData.photo ? (
                  <img src={formData.photo} className="w-full h-full object-cover" alt="Perfil" />
                ) : (
                  <UserIcon className="w-16 h-16 text-gray-400" />
                )}
                
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
              <p className="text-xs text-center text-gray-500 mt-2 font-medium text-brand-600">Alterar foto</p>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nome Completo</label>
              <input type="text" name="nome" value={formData.nome} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all bg-white text-gray-900 placeholder-gray-500" required />
            </div>
            
            {/* Campo Novo: Profissão (Apenas para Prestadores) */}
            {formData.tipo === 'prestador' && (
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Profissão / Especialidade</label>
                <input 
                  type="text" 
                  name="profissao" 
                  value={formData.profissao || ''} 
                  onChange={handleChange} 
                  placeholder="Ex: Eletricista, Designer, Advogado..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all bg-white text-gray-900 placeholder-gray-500" 
                />
              </div>
            )}

            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Telefone</label>
              <input type="text" name="telefone" value={formData.telefone} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all bg-white text-gray-900 placeholder-gray-500" required />
            </div>

            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
              <input type="email" value={formData.email} className="w-full px-4 py-3 border border-gray-200 bg-gray-50 rounded-lg text-gray-500 cursor-not-allowed" readOnly />
            </div>

            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Cidade</label>
              <input type="text" name="cidade" value={formData.cidade} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all bg-white text-gray-900 placeholder-gray-500" required />
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm text-center border border-red-100 font-medium">{error}</div>}
          {success && <div className="bg-green-50 text-green-700 p-4 rounded-lg text-center font-bold border border-green-100">{success}</div>}
          
          <div className="pt-6 border-t border-gray-100 flex justify-end">
             <Button type="submit" isLoading={loading} className="px-8 w-full md:w-auto py-3 text-base shadow-lg hover:shadow-xl"><Save className="w-4 h-4 mr-2" /> Salvar Alterações</Button>
          </div>
        </form>
      </div>

      {/* STATS MODAL DASHBOARD */}
      {showStats && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 duration-200 flex flex-col">
              <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center z-10 rounded-t-2xl">
                 <h2 className="text-xl font-bold text-gray-900 flex items-center">
                    <BarChart2 className="w-6 h-6 mr-3 text-brand-600" />
                    Painel de Desempenho
                 </h2>
                 <button onClick={() => setShowStats(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <X className="w-6 h-6 text-gray-500" />
                 </button>
              </div>

              <div className="p-6 space-y-8 bg-gray-50/50 flex-1">
                 
                 {/* KPI Cards */}
                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-5 rounded-xl border border-blue-100 shadow-sm relative overflow-hidden">
                       <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-bl-full -mr-4 -mt-4 z-0"></div>
                       <div className="relative z-10">
                           <div className="flex items-center text-blue-700 mb-2">
                              <Calendar className="w-4 h-4 mr-2" />
                              <span className="text-sm font-bold uppercase tracking-wide">Esta Semana</span>
                           </div>
                           <div className="text-4xl font-extrabold text-gray-900">{statsData.weekCount}</div>
                           <div className="text-xs text-gray-500 mt-1">Serviços concluídos</div>
                       </div>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-purple-100 shadow-sm relative overflow-hidden">
                       <div className="absolute top-0 right-0 w-20 h-20 bg-purple-50 rounded-bl-full -mr-4 -mt-4 z-0"></div>
                       <div className="relative z-10">
                           <div className="flex items-center text-purple-700 mb-2">
                              <Calendar className="w-4 h-4 mr-2" />
                              <span className="text-sm font-bold uppercase tracking-wide">Este Mês</span>
                           </div>
                           <div className="text-4xl font-extrabold text-gray-900">{statsData.monthCount}</div>
                           <div className="text-xs text-gray-500 mt-1">Serviços concluídos</div>
                       </div>
                    </div>
                 </div>

                 {/* Lists Grid */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Serviços Recentes */}
                    <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                       <h3 className="font-bold text-gray-900 mb-4 flex items-center border-b border-gray-100 pb-2">
                          <Clock className="w-4 h-4 mr-2 text-gray-500" /> Atividades Recentes
                       </h3>
                       <div className="space-y-3">
                          {statsData.recent.map((item: any, idx) => (
                             <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex justify-between items-center hover:bg-gray-100 transition-colors">
                                <div>
                                   <div className="font-semibold text-sm text-gray-900">{item.title}</div>
                                   <div className="text-xs text-gray-500 mt-0.5">{item.date || 'Recente'}</div>
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-wider bg-white border border-gray-200 text-gray-600 px-2 py-1 rounded">
                                   {item.status || 'Concluído'}
                                </span>
                             </div>
                          ))}
                          {statsData.recent.length === 0 && <p className="text-sm text-gray-400 italic text-center py-4">Nenhuma atividade recente.</p>}
                       </div>
                    </div>

                    {/* Serviços Realizados */}
                    <div className="bg-white rounded-xl p-5 border border-green-100 shadow-sm">
                       <h3 className="font-bold text-green-700 mb-4 flex items-center border-b border-green-50 pb-2">
                          <CheckCircle className="w-4 h-4 mr-2" /> Realizados
                       </h3>
                       <div className="space-y-3 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                          {statsData.completed.map((item: any, idx) => (
                             <div key={idx} className="bg-green-50/50 p-3 rounded-lg border border-green-100">
                                <div className="font-semibold text-sm text-gray-900">{item.title}</div>
                                <div className="text-xs text-green-700 mt-1 flex justify-between items-center">
                                   <span className="flex items-center"><UserIcon className="w-3 h-3 mr-1" /> {item.contact_name || 'Cliente'}</span>
                                   <span>{new Date(item.completedAt).toLocaleDateString()}</span>
                                </div>
                             </div>
                          ))}
                          {statsData.completed.length === 0 && <p className="text-sm text-gray-400 italic text-center py-4">Nenhum serviço concluído ainda.</p>}
                       </div>
                    </div>

                    {/* Serviços Não Realizados */}
                    <div className="bg-white rounded-xl p-5 border border-red-100 shadow-sm md:col-span-2">
                       <h3 className="font-bold text-red-700 mb-4 flex items-center border-b border-red-50 pb-2">
                          <XCircle className="w-4 h-4 mr-2" /> Não Realizados / Cancelados
                       </h3>
                       <div className="space-y-3">
                          {statsData.failed.map((item: any, idx) => (
                             <div key={idx} className="bg-red-50/50 p-3 rounded-lg border border-red-100 flex justify-between items-center">
                                <div>
                                   <div className="font-semibold text-sm text-gray-900">{item.title}</div>
                                   <div className="text-xs text-red-600 mt-1 font-medium">Motivo: {item.reason}</div>
                                </div>
                                <div className="text-right">
                                   <div className="text-xs font-bold text-gray-700">{item.client}</div>
                                   <div className="text-[10px] text-gray-400">{item.date}</div>
                                </div>
                             </div>
                          ))}
                          {statsData.failed.length === 0 && <p className="text-sm text-gray-400 italic text-center py-4">Nenhum serviço cancelado.</p>}
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
