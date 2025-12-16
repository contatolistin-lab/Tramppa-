
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User as UserIcon, Search, MessageCircle, ClipboardList, BarChart2, Megaphone, ShieldAlert, CheckCircle, Clock, Users, Briefcase, Lock } from 'lucide-react';
import { User } from '../types';
import { api } from '../services/api';
import { Logo } from './Logo';
import { Button } from './Button';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [user, setUser] = useState<User | null>(() => {
    const userString = localStorage.getItem('ab_user');
    return userString ? JSON.parse(userString) : null;
  });

  const [unreadCount, setUnreadCount] = useState(0);
  const [isAccessBlocked, setIsAccessBlocked] = useState(false);

  useEffect(() => {
    const handleUserUpdate = () => {
      const userString = localStorage.getItem('ab_user');
      const u = userString ? JSON.parse(userString) : null;
      setUser(u);
    };

    // Escuta evento global de bloqueio disparado pela API
    const handleAccessBlocked = () => {
        setIsAccessBlocked(true);
    };

    window.addEventListener('userUpdated', handleUserUpdate);
    window.addEventListener('access_blocked_global', handleAccessBlocked);
    
    return () => {
        window.removeEventListener('userUpdated', handleUserUpdate);
        window.removeEventListener('access_blocked_global', handleAccessBlocked);
    };
  }, []);

  // Notificações em Tempo Real
  useEffect(() => {
      if (!user?.id) return;
      
      const unsubscribe = api.notifications.subscribe(user.id, (notifs, count) => {
          setUnreadCount(count);
      });

      return () => unsubscribe();
  }, [user?.id]);

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    navigate('/');
  };

  const handleLogoClick = () => {
    if (user) {
      navigate('/start');
    } else {
      navigate('/');
    }
  };

  const getVerificationIcon = (status?: string) => {
     if (status === 'verified') return <CheckCircle className="w-3.5 h-3.5 text-green-500" />;
     if (status === 'pending') return <Clock className="w-3.5 h-3.5 text-yellow-500" />;
     return <ShieldAlert className="w-3.5 h-3.5 text-red-500" />;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* GLOBAL BLOCKING MODAL */}
      {isAccessBlocked && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl animate-in zoom-in-95 border border-red-100">
               <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                  <Lock className="w-10 h-10 text-red-600" />
               </div>
               <h2 className="text-2xl font-extrabold text-gray-900 mb-4">Acesso Bloqueado</h2>
               <p className="text-lg text-gray-600 mb-8 font-medium leading-relaxed">
                 Seu período gratuito expirou. Para continuar usando a plataforma, ative seu plano.
               </p>
               
               <div className="space-y-4">
                   <Button 
                     onClick={() => window.location.href = 'https://mpago.la/2Lwt6Xj'} 
                     className="w-full py-4 text-lg bg-green-600 hover:bg-green-700 shadow-xl"
                   >
                     Ativar Plano Agora
                   </Button>
                   
                   <button 
                     onClick={() => { api.logout(); window.location.reload(); }}
                     className="text-gray-400 hover:text-red-500 text-sm font-medium transition-colors"
                   >
                     Sair da conta
                   </button>
               </div>
            </div>
        </div>
      )}

      <nav className="bg-white/90 backdrop-blur-md border-b border-pink-100 sticky top-0 z-50 shadow-sm shadow-pink-50/50 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            
            <div className="flex items-center cursor-pointer group" onClick={handleLogoClick}>
              <div className="transform group-hover:scale-105 transition-transform duration-300 drop-shadow-sm">
                 <Logo className="h-10 w-auto mr-3" variant="full" />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              
              {user ? (
                <>
                  {/* Link Meus Pedidos (Visível para TODOS) */}
                  <Link 
                    to="/my-requests" 
                    className={`group relative flex items-center text-sm font-bold transition-all duration-300 px-4 py-2.5 rounded-2xl ${
                      location.pathname === '/my-requests' 
                        ? 'text-brand-600 bg-pink-50 border border-pink-100 shadow-sm' 
                        : 'text-gray-500 hover:text-brand-600 hover:bg-white'
                    }`}
                  >
                    <ClipboardList className={`w-5 h-5 mr-2 transition-colors ${location.pathname === '/my-requests' ? 'text-brand-500' : 'text-gray-400 group-hover:text-brand-400'}`} />
                    <span className="hidden md:inline">Meus Pedidos</span>
                  </Link>

                  {/* Link Meus Serviços Aceitos (Apenas para Prestadores) */}
                  {user.tipo === 'prestador' && (
                    <Link 
                      to="/accepted-services" 
                      className={`group relative flex items-center text-sm font-bold transition-all duration-300 px-4 py-2.5 rounded-2xl ${
                        location.pathname === '/accepted-services' 
                            ? 'text-brand-600 bg-pink-50 border border-pink-100 shadow-sm' 
                            : 'text-gray-500 hover:text-brand-600 hover:bg-white'
                        }`}
                    >
                      <Briefcase className={`w-5 h-5 mr-2 transition-colors ${location.pathname === '/accepted-services' ? 'text-brand-500' : 'text-gray-400 group-hover:text-brand-400'}`} />
                      <span className="hidden md:inline">Meus Serviços</span>
                    </Link>
                  )}

                  {/* Link Rede */}
                  <Link 
                    to="/network" 
                    className={`group relative flex items-center text-sm font-bold transition-all duration-300 px-4 py-2.5 rounded-2xl ${
                      location.pathname === '/network' 
                        ? 'text-brand-600 bg-pink-50 border border-pink-100 shadow-sm' 
                        : 'text-gray-500 hover:text-brand-600 hover:bg-white'
                    }`}
                  >
                    <Users className={`w-5 h-5 mr-2 transition-colors ${location.pathname === '/network' ? 'text-brand-500' : 'text-gray-400 group-hover:text-brand-400'}`} />
                    <span className="hidden md:inline">Comunidade</span>
                  </Link>
                  
                  {/* Link Sugestões e Reclamações */}
                  <Link 
                    to="/feedback" 
                    className={`group relative flex items-center text-sm font-bold transition-all duration-300 px-4 py-2.5 rounded-2xl ${
                      location.pathname === '/feedback' 
                        ? 'text-brand-600 bg-pink-50 border border-pink-100 shadow-sm' 
                        : 'text-gray-500 hover:text-brand-600 hover:bg-white'
                    }`}
                  >
                    <Megaphone className={`w-5 h-5 mr-2 transition-colors ${location.pathname === '/feedback' ? 'text-brand-500' : 'text-gray-400 group-hover:text-brand-400'}`} />
                    <span className="hidden md:inline">Ajuda</span>
                  </Link>

                  {/* Link Notificações */}
                  <Link 
                    to="/notifications" 
                    className={`relative flex items-center justify-center w-10 h-10 rounded-2xl transition-all duration-300 ml-1 ${
                      location.pathname === '/notifications' 
                        ? 'bg-pink-50 text-brand-600 border border-pink-100 shadow-sm' 
                        : 'text-gray-400 hover:text-brand-600 hover:bg-pink-50/50'
                    }`}
                  >
                    <div className="relative">
                      <MessageCircle className="w-6 h-6" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-gradient-to-r from-brand-500 to-pink-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center border-2 border-white shadow-sm animate-pulse">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="hidden md:flex items-center pl-4 ml-2 border-l border-pink-100 h-8">
                    <Link to="/profile" className="flex items-center hover:opacity-90 transition-opacity group gap-3">
                      {user.photo ? (
                        <div className="p-0.5 rounded-full border-2 border-pink-100 group-hover:border-brand-300 transition-colors shadow-sm">
                            <img 
                              src={user.photo} 
                              alt={user.nome} 
                              className="h-9 w-9 rounded-full object-cover"
                            />
                        </div>
                      ) : (
                        <div className="bg-gradient-to-br from-brand-50 to-pink-100 p-2 rounded-full border border-pink-100 group-hover:shadow-md transition-all">
                           <UserIcon className="h-5 w-5 text-brand-400" />
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-800 text-sm truncate max-w-[100px] leading-tight flex items-center gap-1">
                            {user.nome.split(' ')[0]}
                            {getVerificationIcon(user.verification_status)}
                        </span>
                        <span className="text-[10px] text-brand-500 font-bold uppercase tracking-wider group-hover:text-brand-600">Meu Perfil</span>
                      </div>
                    </Link>
                  </div>
                  
                  <button 
                    onClick={handleLogout}
                    className="p-2.5 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all ml-1"
                    title="Sair"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </>
              ) : (
                <div className="flex items-center ml-4">
                   <Link 
                     to="/login" 
                     className="bg-gradient-to-r from-brand-500 to-pink-600 hover:from-brand-600 hover:to-pink-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-brand-200 transform hover:-translate-y-0.5 flex items-center"
                   >
                     Entrar
                   </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-400 text-sm">
           <div className="mb-2 font-medium">Tramppa &copy; {new Date().getFullYear()}</div>
           <div>Feito com carinho por mulheres, para mulheres.</div>
        </div>
      </footer>
    </div>
  );
};
