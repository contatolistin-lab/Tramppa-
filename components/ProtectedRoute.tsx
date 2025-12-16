
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { User, UserType } from '../types';
import { Lock, CreditCard, LogOut, Megaphone, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { Button } from './Button';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedTypes?: UserType[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedTypes }) => {
  const userString = localStorage.getItem('ab_user');
  const user: User | null = userString ? JSON.parse(userString) : null;
  const location = useLocation();

  if (!user || !user.token) {
    return <Navigate to="/login" replace />;
  }

  // --- LÓGICA DE BLOQUEIO DE ACESSO (ACCESS CONTROL) ---
  if (user.access_enabled === false) {
      const isFeedbackRoute = location.pathname === '/feedback';
      
      // Usuário bloqueado só pode acessar feedback ou fazer logout
      if (!isFeedbackRoute) {
          const isManualBlock = user.blocked_manual === true;
          // Se não for bloqueio manual, assume que é trial expirado se access_enabled é false
          const isTrialExpired = !isManualBlock && (user.subscription_status === 'expired' || user.blocked_reason === 'trial_expired');

          return (
              <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                  <div className="bg-white rounded-3xl shadow-xl max-w-md w-full p-8 text-center border border-red-100">
                      <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                          {isManualBlock ? <AlertCircle className="w-10 h-10 text-red-600" /> : <Lock className="w-10 h-10 text-red-600" />}
                      </div>
                      
                      <h2 className="text-2xl font-extrabold text-gray-900 mb-2">
                          {isManualBlock ? "Conta Bloqueada" : "Período de Teste Expirado"}
                      </h2>
                      
                      <p className="text-gray-500 mb-8 leading-relaxed">
                          {isManualBlock 
                            ? "Sua conta foi suspensa administrativamente. Entre em contato com o suporte para mais informações." 
                            : "Seu período gratuito de 7 dias acabou. Para continuar recebendo e aceitando serviços, ative seu plano profissional."}
                      </p>
                      
                      <div className="space-y-3">
                          {!isManualBlock && (
                              <Button 
                                onClick={() => window.location.href = 'https://mpago.la/2Lwt6Xj'}
                                className="w-full py-3 bg-green-600 hover:bg-green-700 shadow-lg text-lg"
                              >
                                  <CreditCard className="w-5 h-5 mr-2" />
                                  Ativar Plano Agora
                              </Button>
                          )}
                          
                          <Button 
                            variant="outline"
                            onClick={() => window.location.href = '#/feedback'}
                            className="w-full"
                          >
                              <Megaphone className="w-4 h-4 mr-2" />
                              Falar com Suporte
                          </Button>
                          
                          <button 
                            onClick={() => { api.logout(); window.location.href = '#/'; }}
                            className="text-gray-400 text-sm hover:text-red-600 mt-4 flex items-center justify-center w-full py-2"
                          >
                              <LogOut className="w-4 h-4 mr-1" /> Sair da conta
                          </button>
                      </div>
                  </div>
              </div>
          );
      }
  }

  if (allowedTypes && !allowedTypes.includes(user.tipo)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
