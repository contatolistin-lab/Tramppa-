
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Hammer, ClipboardList, Briefcase } from 'lucide-react';

export const RoleSelection: React.FC = () => {
  const navigate = useNavigate();
  const userString = localStorage.getItem('ab_user');
  const user = userString ? JSON.parse(userString) : null;
  
  const isProvider = user?.tipo === 'prestador';

  return (
    <div className="min-h-[80vh] flex flex-col items-center px-4 pt-10">
      
      <div className="text-center max-w-2xl mx-auto mb-10 mt-8">
        <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
          {isProvider ? (
            <>
              Olá, <span className="text-brand-600">Parceira!</span><br/>
              O que vamos fazer hoje?
            </>
          ) : (
            <>
              Olá! Como podemos<br/>ajudar <span className="text-brand-600">você</span> hoje?
            </>
          )}
        </h1>
        <p className="text-gray-500 text-lg mb-8">
          {isProvider 
            ? "Você tem total liberdade aqui. Contrate serviços de outras mulheres ou ofereça seus talentos para a comunidade."
            : "Gerencie seus pedidos ou explore os serviços disponíveis na nossa rede."
          }
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mx-auto pb-12">
          {/* CARTÃO 1: CONTRATAR */}
          <button
            onClick={() => navigate('/client')}
            className="group relative flex flex-col items-center justify-center p-10 bg-white border border-gray-200 rounded-3xl shadow-sm hover:shadow-2xl hover:border-red-600 transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="w-20 h-20 bg-red-50 rounded-2xl flex items-center justify-center mb-6 text-red-600 group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
              <Search className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Preciso de Ajuda</h3>
            <p className="text-gray-500 text-center mb-8 px-4">
              Encontre mulheres de confiança para realizar serviços de beleza, reparos, cuidados e muito mais.
            </p>
            <div className="mt-auto px-8 py-3 bg-gray-50 text-gray-700 font-bold rounded-xl text-sm group-hover:bg-red-600 group-hover:text-white transition-colors w-full">
              Solicitar Serviço
            </div>
          </button>

          {/* CARTÃO 2: CONDICIONAL */}
          {isProvider ? (
            /* VISÃO DO PRESTADOR */
            <button
              onClick={() => navigate('/provider')}
              className="group relative flex flex-col items-center justify-center p-10 bg-white border border-gray-200 rounded-3xl shadow-sm hover:shadow-2xl hover:border-brand-600 transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="w-20 h-20 bg-brand-50 rounded-2xl flex items-center justify-center mb-6 text-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-colors duration-300">
                <Briefcase className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Quero Trabalhar</h3>
              <p className="text-gray-500 text-center mb-8 px-4">
                Veja quem está precisando das suas habilidades hoje e conquiste sua independência financeira.
              </p>
              <div className="mt-auto px-8 py-3 bg-gray-50 text-gray-700 font-bold rounded-xl text-sm group-hover:bg-brand-600 group-hover:text-white transition-colors w-full">
                Ver Pedidos Disponíveis
              </div>
            </button>
          ) : (
            /* VISÃO DO CONTRATANTE */
            <button
              onClick={() => navigate('/provider')}
              className="group relative flex flex-col items-center justify-center p-10 bg-white border border-gray-200 rounded-3xl shadow-sm hover:shadow-2xl hover:border-brand-600 transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="w-20 h-20 bg-brand-50 rounded-2xl flex items-center justify-center mb-6 text-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-colors duration-300">
                <ClipboardList className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Mural de Serviços</h3>
              <p className="text-gray-500 text-center mb-8 px-4">
                Dê uma olhadinha no que outras mulheres estão pedindo na comunidade.
              </p>
              <div className="mt-auto px-8 py-3 bg-gray-50 text-gray-700 font-bold rounded-xl text-sm group-hover:bg-brand-600 group-hover:text-white transition-colors w-full">
                Explorar Comunidade
              </div>
            </button>
          )}
      </div>
    </div>
  );
};
