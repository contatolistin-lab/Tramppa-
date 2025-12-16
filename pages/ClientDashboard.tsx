
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Button } from '../components/Button';
import { ServiceRequestPayload, User } from '../types';
import { Send, ArrowLeft, ShieldAlert, Heart, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ClientDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState<ServiceRequestPayload>({
    title: '',
    description: '',
    city: '',
    neighborhood: '',
    urgency: 'media',
    contact_name: '',
    contact_phone: '',
    contact_email: ''
  });

  // Carrega usuário fresco do banco para garantir dados de contato corretos
  useEffect(() => {
    const unsub = api.onUserChange((u) => {
        if (!u) {
            navigate('/login');
        } else {
            setUser(u);
            // Preenche o formulário apenas se estiver vazio (primeira carga)
            setFormData(prev => ({
                ...prev,
                city: prev.city || u.cidade || '',
                neighborhood: prev.neighborhood || '',
                contact_name: prev.contact_name || u.nome || '',
                contact_phone: prev.contact_phone || u.telefone || '',
                contact_email: prev.contact_email || u.email || ''
            }));
        }
    });
    return () => unsub();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    try {
      await api.publishRequest(formData);
      setSuccess(true);
      // Não limpamos o form imediatamente caso o usuário queira ver o sucesso
    } catch (error) {
      alert('Erro ao publicar pedido. Verifique sua conexão.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoToMyRequests = () => {
      navigate('/my-requests');
  };

  if (!user) return <div className="p-8 text-center">Carregando perfil...</div>;

  // BLOQUEIO DE SEGURANÇA
  if (user.verification_status !== 'verified') {
     return (
         <div className="max-w-3xl mx-auto py-12 px-4 text-center">
             <div className="bg-white rounded-2xl shadow-xl border border-red-100 p-8">
                 <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                     <ShieldAlert className="w-10 h-10" />
                 </div>
                 <h2 className="text-2xl font-bold text-gray-900 mb-4">Verificação Necessária</h2>
                 <p className="text-gray-600 mb-8 max-w-md mx-auto">
                     Para garantir a segurança da nossa comunidade, precisamos confirmar sua identidade antes de você solicitar serviços.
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

  if (success) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12 px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-pink-100 p-8">
            <div className="w-20 h-20 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                <Heart className="w-10 h-10 fill-current" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Pedido Enviado, Amiga!</h2>
            <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
                Sua solicitação já está visível para nossas profissionais. Fique atenta, em breve você receberá propostas.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button onClick={() => { setSuccess(false); setFormData(prev => ({...prev, title: '', description: ''})); }} variant="outline">
                    Pedir Outra Coisa
                </Button>
                <Button onClick={handleGoToMyRequests} variant="primary" className="shadow-lg">
                    Acompanhar Meus Pedidos
                </Button>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="mb-6 pt-4">
        <button 
            onClick={() => navigate('/start')}
            className="flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium px-2 py-2 rounded-lg hover:bg-white"
        >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Voltar para o Menu
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-brand-50 to-white">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                Solicitar Serviço <Sparkles className="w-5 h-5 text-brand-500" />
            </h1>
            <p className="text-sm text-gray-600 mt-1">
                Conecte-se com profissionais de confiança para cuidar de você.
            </p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Qual serviço você deseja fazer?</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none transition-shadow bg-white text-gray-900 placeholder-gray-400"
              placeholder="Ex: Manicure, Maquiagem, Limpeza de Pele, Cabelo, Massagem..."
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Conte como você gostaria</label>
            <textarea 
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none h-32 transition-shadow resize-none bg-white text-gray-900 placeholder-gray-400 leading-relaxed"
              placeholder="Ex: Preciso de uma maquiagem para casamento no sábado à tarde. Gosto de tons neutros. Tenho pele sensível..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Cidade</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white text-gray-900 placeholder-gray-500"
                value={formData.city}
                onChange={e => setFormData({...formData, city: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Bairro</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white text-gray-900 placeholder-gray-400"
                placeholder="Ex: Centro"
                value={formData.neighborhood}
                onChange={e => setFormData({...formData, neighborhood: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Para quando?</label>
              <select 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white text-gray-900"
                value={formData.urgency}
                onChange={(e: any) => setFormData({...formData, urgency: e.target.value})}
              >
                <option value="baixa">Sem pressa (Pode esperar)</option>
                <option value="media">Para os próximos dias</option>
                <option value="alta">Urgente (Hoje ou Amanhã)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 border-t border-gray-100 pt-6">
             <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Seu Nome</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white text-gray-900 placeholder-gray-500"
                  value={formData.contact_name}
                  onChange={e => setFormData({...formData, contact_name: e.target.value})}
                />
             </div>
             <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Seu WhatsApp</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white text-gray-900 placeholder-gray-500"
                  value={formData.contact_phone}
                  onChange={e => setFormData({...formData, contact_phone: e.target.value})}
                />
             </div>
          </div>

          <div className="pt-4">
            <Button type="submit" className="w-full py-4 text-lg shadow-lg hover:shadow-xl transition-all" isLoading={loading}>
              Divulgar Pedido na Comunidade
            </Button>
            <p className="text-center text-xs text-gray-400 mt-4">
                Seus dados de contato só serão revelados quando você aceitar uma profissional.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
