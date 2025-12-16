import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { User, Address } from '../types';
import { Button } from '../components/Button';
import { Shield, Upload, CheckCircle, AlertTriangle, User as UserIcon, MapPin, FileText, Camera, Clock, ArrowLeft, Heart } from 'lucide-react';

export const Verification: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState('');

  // Refs para inputs de arquivo
  const docFrontRef = useRef<HTMLInputElement>(null);
  const docBackRef = useRef<HTMLInputElement>(null);
  const selfieRef = useRef<HTMLInputElement>(null);

  // Estados do Formulário
  const [cpf, setCpf] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  
  const [address, setAddress] = useState<Address>({
      cep: '', rua: '', numero: '', bairro: '', cidade: '', estado: '', complemento: ''
  });

  const [docs, setDocs] = useState({
      frente: '',
      verso: '',
      selfie: ''
  });

  const [providerData, setProviderData] = useState({
      descricao: '',
      disponivel: true
  });

  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    const unsub = api.onUserChange((u) => {
        if (!u) navigate('/login');
        else setUser(u);
    });
    return () => unsub();
  }, [navigate]);

  // Função auxiliar para compressão de imagem (reutilizada)
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800; // Maior qualidade para documentos
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, type: 'frente' | 'verso' | 'selfie') => {
      const file = e.target.files?.[0];
      if (file) {
          try {
              const base64 = await compressImage(file);
              setDocs(prev => ({ ...prev, [type]: base64 }));
          } catch (err) {
              alert("Erro ao processar imagem.");
          }
      }
  };

  const formatCPF = (v: string) => {
      v = v.replace(/\D/g, "");
      if (v.length > 11) v = v.substring(0, 11);
      v = v.replace(/(\d{3})(\d)/, "$1.$2");
      v = v.replace(/(\d{3})(\d)/, "$1.$2");
      v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
      return v;
  };

  const handleCepBlur = async () => {
      const cep = address.cep.replace(/\D/g, '');
      if (cep.length === 8) {
          try {
              const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
              const data = await res.json();
              if (!data.erro) {
                  setAddress(prev => ({
                      ...prev,
                      rua: data.logradouro,
                      bairro: data.bairro,
                      cidade: data.localidade,
                      estado: data.uf
                  }));
              }
          } catch (e) {
              console.error("Erro CEP", e);
          }
      }
  };

  const validateStep = () => {
      setError('');
      if (step === 1) {
          if (cpf.length < 14 || !dataNascimento) {
              setError("Preencha CPF e Data de Nascimento corretamente.");
              return false;
          }
      }
      if (step === 2) {
          if (!address.cep || !address.rua || !address.numero || !address.cidade || !address.estado) {
              setError("Preencha o endereço completo.");
              return false;
          }
      }
      if (step === 3) {
          if (!docs.frente || !docs.verso || !docs.selfie) {
              setError("Você precisa enviar todas as fotos solicitadas.");
              return false;
          }
      }
      return true;
  };

  const nextStep = () => {
      if (validateStep()) setStep(prev => prev + 1);
  };

  const handleSubmit = async () => {
      if (!acceptedTerms) {
          setError("Você deve aceitar os termos.");
          return;
      }

      setLoading(true);
      try {
          await api.submitVerification({
              cpf,
              data_nascimento: dataNascimento,
              endereco: address,
              documento_frente: docs.frente,
              documento_verso: docs.verso,
              selfie: docs.selfie,
              // Dados extras se for prestador
              ...(user?.tipo === 'prestador' ? {
                  descricao_profissional: providerData.descricao,
                  disponivel_para_servicos: providerData.disponivel
              } : {})
          });
          
          // Sucesso - Estado Pending
          navigate('/start'); // Redireciona para o menu, onde verá o status Pendente
      } catch (err: any) {
          setError(err.message);
      } finally {
          setLoading(false);
      }
  };

  if (!user) return null;

  // Se já estiver verificado ou pendente, mostra mensagem
  if (user.verification_status === 'pending') {
      return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
              <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md text-center">
                  <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Clock className="w-10 h-10 text-yellow-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Verificação em Análise</h2>
                  <p className="text-gray-500 mb-6">
                      Seus documentos foram enviados e estão sendo analisados. Garantimos que a Tramppa permaneça um ambiente seguro e exclusivo.
                  </p>
                  <Button onClick={() => navigate('/start')} variant="outline">Voltar ao Menu</Button>
              </div>
          </div>
      );
  }
  
  if (user.verification_status === 'verified') {
     return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Conta Verificada</h2>
                <p className="text-gray-500 mb-6">
                    Sua identidade foi confirmada. Você tem acesso total à nossa comunidade.
                </p>
                <Button onClick={() => navigate('/start')}>Ir para o Início</Button>
            </div>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        
        {/* BOTÃO VOLTAR NO TOPO */}
        <div className="mb-6 pt-4">
            <button 
                onClick={() => navigate('/start')}
                className="group flex items-center text-gray-500 hover:text-brand-600 transition-colors font-medium px-2 py-2 rounded-lg hover:bg-gray-100"
            >
                <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                Voltar para o Menu
            </button>
        </div>

        <div className="mb-8 text-center">
           <div className="inline-flex items-center justify-center p-3 bg-brand-100 rounded-full mb-4">
              <Shield className="w-8 h-8 text-brand-600" />
           </div>
           <h1 className="text-3xl font-bold text-gray-900">Verificação de Identidade</h1>
           <p className="text-gray-500 mt-2">Para mantermos nossa comunidade segura e exclusiva para mulheres.</p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-between mb-8 relative">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10 rounded"></div>
            {[1, 2, 3, 4].map(s => (
                <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${step >= s ? 'bg-brand-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {s}
                </div>
            ))}
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-8">
                
                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center">
                        <AlertTriangle className="w-5 h-5 mr-2" />
                        {error}
                    </div>
                )}

                {step === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                        <h2 className="text-xl font-bold flex items-center"><UserIcon className="mr-2" /> Dados Pessoais</h2>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                            <input type="text" value={user.nome} disabled className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
                                <input 
                                    type="text" 
                                    value={cpf} 
                                    onChange={e => setCpf(formatCPF(e.target.value))}
                                    placeholder="000.000.000-00"
                                    maxLength={14}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Data de Nascimento</label>
                                <input 
                                    type="date" 
                                    value={dataNascimento} 
                                    onChange={e => setDataNascimento(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500" 
                                />
                            </div>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                        <h2 className="text-xl font-bold flex items-center"><MapPin className="mr-2" /> Endereço Residencial</h2>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                            <input 
                                type="text" 
                                value={address.cep} 
                                onChange={e => setAddress({...address, cep: e.target.value})}
                                onBlur={handleCepBlur}
                                placeholder="00000-000"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500" 
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Rua</label>
                                <input 
                                    type="text" 
                                    value={address.rua} 
                                    onChange={e => setAddress({...address, rua: e.target.value})}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                                <input 
                                    type="text" 
                                    value={address.numero} 
                                    onChange={e => setAddress({...address, numero: e.target.value})}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500" 
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
                                <input 
                                    type="text" 
                                    value={address.bairro} 
                                    onChange={e => setAddress({...address, bairro: e.target.value})}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                                <input 
                                    type="text" 
                                    value={address.cidade} 
                                    onChange={e => setAddress({...address, cidade: e.target.value})}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500" 
                                />
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Estado (UF)</label>
                            <input 
                                type="text" 
                                value={address.estado} 
                                onChange={e => setAddress({...address, estado: e.target.value})}
                                maxLength={2}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none uppercase bg-white text-gray-900 placeholder-gray-500" 
                            />
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                        <h2 className="text-xl font-bold flex items-center"><FileText className="mr-2" /> Documentos</h2>
                        <p className="text-sm text-gray-500 bg-brand-50 p-3 rounded-lg border border-brand-100 flex gap-2">
                            <Heart className="w-5 h-5 text-brand-500 shrink-0" />
                            <span>Envie fotos legíveis do seu RG ou CNH e uma Selfie. Isso garante que a plataforma seja segura para todas nós.</span>
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Frente */}
                            <div 
                                onClick={() => docFrontRef.current?.click()}
                                className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${docs.frente ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-brand-500'}`}
                            >
                                <input type="file" ref={docFrontRef} hidden accept="image/*" onChange={e => handleFileChange(e, 'frente')} />
                                {docs.frente ? <CheckCircle className="w-8 h-8 text-green-500 mb-2" /> : <Upload className="w-8 h-8 text-gray-400 mb-2" />}
                                <span className="text-sm font-medium">Doc. Frente</span>
                            </div>

                            {/* Verso */}
                            <div 
                                onClick={() => docBackRef.current?.click()}
                                className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${docs.verso ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-brand-500'}`}
                            >
                                <input type="file" ref={docBackRef} hidden accept="image/*" onChange={e => handleFileChange(e, 'verso')} />
                                {docs.verso ? <CheckCircle className="w-8 h-8 text-green-500 mb-2" /> : <Upload className="w-8 h-8 text-gray-400 mb-2" />}
                                <span className="text-sm font-medium">Doc. Verso</span>
                            </div>

                            {/* Selfie */}
                            <div 
                                onClick={() => selfieRef.current?.click()}
                                className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${docs.selfie ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-brand-500'}`}
                            >
                                <input type="file" ref={selfieRef} hidden accept="image/*" onChange={e => handleFileChange(e, 'selfie')} />
                                {docs.selfie ? <CheckCircle className="w-8 h-8 text-green-500 mb-2" /> : <Camera className="w-8 h-8 text-gray-400 mb-2" />}
                                <span className="text-sm font-medium">Selfie com Doc</span>
                            </div>
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                        <h2 className="text-xl font-bold flex items-center"><CheckCircle className="mr-2" /> Finalizar</h2>
                        
                        {user.tipo === 'prestador' && (
                            <div className="bg-gray-50 p-4 rounded-xl mb-6">
                                <h3 className="font-bold text-gray-800 mb-2">Informações Profissionais</h3>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Breve Descrição Profissional</label>
                                    <textarea 
                                        className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500"
                                        placeholder="Conte sobre sua experiência e habilidades..."
                                        rows={3}
                                        value={providerData.descricao}
                                        onChange={e => setProviderData({...providerData, descricao: e.target.value})}
                                    />
                                </div>
                                <label className="flex items-center">
                                    <input 
                                        type="checkbox" 
                                        checked={providerData.disponivel} 
                                        onChange={e => setProviderData({...providerData, disponivel: e.target.checked})}
                                        className="mr-2 h-4 w-4 text-brand-600 focus:ring-brand-500"
                                    />
                                    <span className="text-sm text-gray-700">Estou disponível para serviços imediatos.</span>
                                </label>
                            </div>
                        )}

                        <div className="border-t border-gray-200 pt-6">
                            <label className="flex items-start">
                                <input 
                                    type="checkbox" 
                                    checked={acceptedTerms}
                                    onChange={e => setAcceptedTerms(e.target.checked)}
                                    className="mt-1 mr-3 h-5 w-5 text-brand-600 focus:ring-brand-500 border-gray-300 rounded"
                                />
                                <span className="text-sm text-gray-600">
                                    Declaro que sou mulher e que as informações fornecidas são verdadeiras. 
                                    Estou ciente de que perfis falsos ou masculinos serão bloqueados permanentemente para manter a segurança da comunidade.
                                </span>
                            </label>
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-gray-50 px-8 py-5 border-t border-gray-200 flex justify-between items-center">
                {step > 1 ? (
                    <Button variant="outline" onClick={() => setStep(prev => prev - 1)}>Voltar</Button>
                ) : (
                    <Button variant="outline" onClick={() => navigate('/start')}>Cancelar</Button>
                )}
                
                {step < 4 ? (
                    <Button onClick={nextStep}>Próximo</Button>
                ) : (
                    <Button onClick={handleSubmit} isLoading={loading} className="bg-green-600 hover:bg-green-700">
                        Enviar para Análise
                    </Button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};