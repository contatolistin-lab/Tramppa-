import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Button } from '../components/Button';
import { Lock, Mail, Phone } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Register specific states
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [tipo, setTipo] = useState<'contratante' | 'prestador'>('contratante');

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await api.loginWithGoogle();
      navigate('/start', { replace: true });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao autenticar com Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!nome || !email || !password || !telefone || !cidade || !estado) {
          throw new Error("Preencha todos os campos.");
        }

        await api.signup({
          nome, email, password, telefone, cidade, estado,
          tipo: tipo, // Usa o tipo selecionado pelo usuário
          categories: []
        });
        
      } else {
        await api.login({ email, password });
      }

      navigate('/start', { replace: true });

    } catch (err: any) {
      console.error("Login Error Object:", err);
      let msg = "Erro na operação.";
      const code = err.code || '';
      const message = err.message || '';
      
      // Tradução de erros comuns do Firebase Auth
      if (code === 'auth/invalid-credential' || message.includes('auth/invalid-credential') || 
          code === 'auth/user-not-found' || message.includes('auth/user-not-found') || 
          code === 'auth/wrong-password' || message.includes('auth/wrong-password')) {
          msg = "E-mail ou senha incorretos.";
      } else if (code === 'auth/email-already-in-use' || message.includes('auth/email-already-in-use')) {
          msg = "Este e-mail já está cadastrado.";
      } else if (code === 'auth/weak-password' || message.includes('auth/weak-password')) {
          msg = "A senha deve ter pelo menos 6 caracteres.";
      } else if (message) {
          msg = message;
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-4 mb-12">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        
        <div className="flex text-center border-b border-gray-200">
          <button 
            type="button"
            onClick={() => { setIsRegister(false); setError(''); }}
            className={`flex-1 py-4 font-semibold text-sm uppercase tracking-wider ${!isRegister ? 'bg-white text-brand-600 border-b-2 border-brand-600' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
          >
            Entrar
          </button>
          <button 
            type="button"
            onClick={() => { setIsRegister(true); setError(''); }}
            className={`flex-1 py-4 font-semibold text-sm uppercase tracking-wider ${isRegister ? 'bg-white text-brand-600 border-b-2 border-brand-600' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
          >
            Criar Conta
          </button>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">
            {isRegister ? 'Junte-se a nós' : 'Bem-vinda de volta'}
          </h2>

          <button 
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors mb-6"
          >
             <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Entrar com Google
          </button>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {isRegister && (
              <>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Eu quero:</label>
                   <div className="flex gap-4">
                      <label className="flex items-center text-gray-900 cursor-pointer">
                         <input type="radio" name="tipo" checked={tipo === 'contratante'} onChange={() => setTipo('contratante')} className="mr-2 accent-brand-600" />
                         Contratar (Sou Cliente)
                      </label>
                      <label className="flex items-center text-gray-900 cursor-pointer">
                         <input type="radio" name="tipo" checked={tipo === 'prestador'} onChange={() => setTipo('prestador')} className="mr-2 accent-brand-600" />
                         Trabalhar (Sou Profissional)
                      </label>
                   </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                  <input
                    type="text" required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500"
                    placeholder="Maria Silva"
                    value={nome} onChange={e => setNome(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <input
                    type="tel" required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500"
                    placeholder="(11) 99999-9999"
                    value={telefone} onChange={e => setTelefone(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                    <input
                      type="text" required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500"
                      placeholder="Sua cidade"
                      value={cidade} onChange={e => setCidade(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">UF</label>
                    <input
                      type="text" required maxLength={2}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 outline-none uppercase bg-white text-gray-900 placeholder-gray-500"
                      placeholder="UF"
                      value={estado} onChange={e => setEstado(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email" required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500"
                placeholder="seu@email.com"
                value={email} onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
              <input
                type="password" required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 outline-none bg-white text-gray-900 placeholder-gray-500"
                placeholder="********"
                value={password} onChange={e => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center border border-red-100 animate-pulse">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-lg" isLoading={loading}>
              {isRegister ? 'Criar Conta' : 'Acessar'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};