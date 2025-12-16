
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Hammer, CheckCircle, CreditCard, ArrowRight, Check, ChevronDown, ChevronUp, HelpCircle, ShieldCheck, UserCheck, Lock, FileCheck, Smartphone, Heart, Scissors, Palette, Smile, Eye, Zap, Activity, Dumbbell, Apple, Baby, BookOpen, Briefcase, Sparkles, Wrench, Layers } from 'lucide-react';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';

const FAQItem: React.FC<{ question: string; answer: React.ReactNode }> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-xl mb-3 bg-white overflow-hidden hover:border-brand-200 transition-colors">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 text-left focus:outline-none"
      >
        <span className="font-semibold text-gray-900">{question}</span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-brand-600" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>
      {isOpen && (
        <div className="px-5 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-50 pt-4 animate-in slide-in-from-top-1">
          {answer}
        </div>
      )}
    </div>
  );
};

// Dados das categorias para a seção informativa
const SERVICE_CATEGORIES_INFO = [
  { name: "Cabeleireira", desc: "Cortes, coloração, tratamentos capilares e penteados.", icon: Scissors },
  { name: "Manicure e Pedicure", desc: "Cuidados estéticos e saúde das unhas das mãos e pés.", icon: Sparkles },
  { name: "Maquiadora", desc: "Maquiagem social, artística e para eventos especiais.", icon: Palette },
  { name: "Esteticista", desc: "Limpeza de pele, tratamentos faciais e corporais.", icon: Smile },
  { name: "Designer de Sobrancelhas", desc: "Design, micropigmentação, henna e extensão de cílios.", icon: Eye },
  { name: "Depiladora", desc: "Depilação com cera, linha, laser ou fotodepilação.", icon: Zap },
  { name: "Massoterapeuta", desc: "Massagens relaxantes, modeladoras, drenagem e terapêuticas.", icon: Activity },
  { name: "Psicóloga / Terapeuta", desc: "Atendimento psicológico, terapia holística e apoio emocional.", icon: Heart },
  { name: "Personal Trainer", desc: "Acompanhamento físico, treinos personalizados e yoga.", icon: Dumbbell },
  { name: "Nutricionista", desc: "Planejamento alimentar, reeducação e dietas específicas.", icon: Apple },
  { name: "Cuidadora", desc: "Cuidados com idosos, crianças (Babá) ou pessoas com necessidades.", icon: Baby },
  { name: "Professora Particular", desc: "Aulas de reforço escolar, idiomas, música ou artes.", icon: BookOpen },
  { name: "Consultora de Imagem", desc: "Consultoria de estilo, coloração pessoal e moda.", icon: Briefcase },
  { name: "Personal Organizer", desc: "Organização de ambientes, armários e mudanças.", icon: Layers },
  { name: "Reparos (Marida de Aluguel)", desc: "Pequenos consertos, instalações, pintura e manutenção.", icon: Wrench },
  { name: "Limpeza e Diarista", desc: "Faxina residencial, comercial e limpeza pós-obra.", icon: Hammer },
];

export const Home: React.FC = () => {
  const navigate = useNavigate();

  const handleSubscribe = () => {
    window.location.href = 'https://mpago.la/2Lwt6Xj';
  };

  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mt-8 mb-16 px-4">
        
        {/* Logo in Hero */}
        <div className="flex justify-center mb-8">
          <Logo className="h-20 md:h-32 w-auto drop-shadow-sm" variant="full" />
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
          Serviços de <span className="text-brand-500">mulheres</span>, para <span className="text-brand-500">mulheres</span>.
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-10">
          A plataforma segura onde você encontra profissionais verificadas para resolver o que precisa. Um ambiente de confiança, respeito e acolhimento.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Button 
            onClick={() => navigate('/signup?type=contratante')}
            className="text-lg px-8 py-4 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all bg-red-600 hover:bg-red-700 border-none"
          >
            <Search className="mr-2 h-5 w-5" />
            Busco uma Profissional
          </Button>
          <Button 
            variant="primary"
            onClick={() => navigate('/signup?type=prestador')}
            className="text-lg px-8 py-4 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all bg-brand-600 hover:bg-brand-700 border-none"
          >
            <Hammer className="mr-2 h-5 w-5" />
            Sou Profissional
          </Button>
        </div>

        {/* Subscribe CTA for existing users or direct conversion */}
        <div className="bg-brand-50 border border-brand-100 rounded-2xl p-6 max-w-md mx-auto">
          <h3 className="text-gray-900 font-bold text-lg mb-2">Faça parte da nossa comunidade</h3>
          <p className="text-gray-600 text-sm mb-4">
            Garanta acesso a oportunidades exclusivas e seguras na sua região.
          </p>
          <Button 
            variant="outline"
            onClick={handleSubscribe}
            className="w-full border-brand-600 text-brand-600 hover:bg-white"
          >
            <CreditCard className="mr-2 h-4 w-4" />
            Assinar Plano Profissional (R$ 47,00)
          </Button>
        </div>
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-8 w-full mt-8 max-w-6xl px-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="bg-brand-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-brand-600">
            <Heart className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-2">Sororidade e Apoio</h3>
          <p className="text-gray-600">Mais do que serviços, criamos conexões. Um espaço onde mulheres apoiam o trabalho de outras mulheres.</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="bg-accent-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-accent-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-2">Segurança em Primeiro Lugar</h3>
          <p className="text-gray-600">Todas as usuárias passam por verificação. Você sabe quem está contratando e quem está entrando na sua casa.</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-green-600">
            <CheckCircle className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-2">Comece Gratuitamente</h3>
          <p className="text-gray-600">
            Para profissionais: experimente a plataforma por 7 dias grátis. Depois, um valor acessível de <span className="font-bold text-gray-900">R$ 47,00/mês</span>.
          </p>
          <div className="mt-4 pt-4 border-t border-gray-100">
             <button onClick={handleSubscribe} className="text-green-700 font-semibold text-sm flex items-center hover:underline">
               Ver planos <ArrowRight className="ml-1 w-4 h-4" />
             </button>
          </div>
        </div>
      </div>

      {/* --- SEÇÃO DE CATÁLOGO DE SERVIÇOS (INFORMATIVA) --- */}
      <div className="w-full bg-white py-24 border-t border-gray-100 mt-24">
         <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
               <span className="text-brand-600 font-bold uppercase tracking-wider text-xs bg-brand-50 px-3 py-1 rounded-full border border-brand-100">
                  O que você encontra aqui
               </span>
               <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-4 mb-4">
                  Categorias de Serviços
               </h2>
               <p className="text-gray-500 max-w-2xl mx-auto text-lg">
                  Confira abaixo os tipos de serviços aceitos em nossa plataforma. 
                  Esta lista é informativa para ajudar você a entender se seu perfil se encaixa.
               </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
               {SERVICE_CATEGORIES_INFO.map((cat, idx) => (
                 <div 
                    key={idx} 
                    className="p-6 rounded-2xl bg-gray-50 border border-gray-100 hover:border-brand-200 hover:bg-white transition-colors cursor-default group"
                 >
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-brand-600 mb-4 shadow-sm border border-gray-100 group-hover:scale-110 transition-transform duration-300">
                       <cat.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 text-lg">{cat.name}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{cat.desc}</p>
                 </div>
               ))}
            </div>
            
            <div className="mt-12 text-center">
               <p className="text-sm text-gray-400 italic bg-gray-50 inline-block px-4 py-2 rounded-full border border-gray-100">
                  * Outras categorias compatíveis com a proposta da plataforma também podem ser aceitas.
               </p>
            </div>
         </div>
      </div>

      {/* --- SEÇÃO DE SEGURANÇA E VERIFICAÇÃO --- */}
      <div className="w-full bg-brand-50 py-24 border-y border-brand-100">
          <div className="max-w-6xl mx-auto px-4">
             {/* Header */}
             <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-brand-600 text-xs font-bold uppercase tracking-wider mb-4 border border-brand-200">
                   <Lock className="w-4 h-4" /> Ambiente Protegido
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
                  Sua segurança é nossa prioridade.
                </h2>
                <p className="text-gray-600 max-w-2xl mx-auto text-lg">
                  Implementamos processos rigorosos para garantir que a Tramppa seja um espaço exclusivo e seguro para mulheres.
                </p>
             </div>

             {/* Grid of Benefits */}
             <div className="grid md:grid-cols-3 gap-8 mb-20">
                {/* Card 1 */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                   <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                      <UserCheck className="w-24 h-24 text-brand-600" />
                   </div>
                   <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center text-brand-600 mb-6 transition-colors">
                      <UserCheck className="w-7 h-7" />
                   </div>
                   <h3 className="text-xl font-bold text-gray-900 mb-3">Identidade Confirmada</h3>
                   <p className="text-gray-500 leading-relaxed">
                      Validamos documentos e realizamos reconhecimento facial para garantir que todas as usuárias são mulheres reais.
                   </p>
                </div>
                
                {/* Card 2 */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                   <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                      <Lock className="w-24 h-24 text-green-600" />
                   </div>
                   <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center text-green-600 mb-6 transition-colors">
                      <Lock className="w-7 h-7" />
                   </div>
                   <h3 className="text-xl font-bold text-gray-900 mb-3">Privacidade Total</h3>
                   <p className="text-gray-500 leading-relaxed">
                      Seus dados de contato (telefone e endereço exato) só são compartilhados quando você decide fechar um serviço.
                   </p>
                </div>

                {/* Card 3 */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                   <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                      <CheckCircle className="w-24 h-24 text-accent-600" />
                   </div>
                   <div className="w-14 h-14 bg-accent-50 rounded-xl flex items-center justify-center text-accent-600 mb-6 transition-colors">
                      <CheckCircle className="w-7 h-7" />
                   </div>
                   <h3 className="text-xl font-bold text-gray-900 mb-3">Profissionais Verificadas</h3>
                   <p className="text-gray-500 leading-relaxed">
                      Prestadoras com o selo de verificação passaram por uma análise extra, garantindo mais tranquilidade para quem contrata.
                   </p>
                </div>
             </div>

             {/* Verification Process Steps (Visual) */}
             <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-gray-100 overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 to-brand-500"></div>
                
                <div className="grid md:grid-cols-2 gap-12 items-center">
                   <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-6">Processo de Segurança</h3>
                      <div className="space-y-8">
                         {/* Step 1 */}
                         <div className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-brand-50 text-brand-600 border border-brand-100 flex items-center justify-center font-bold shadow-sm">1</div>
                            <div>
                               <h4 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                                  Envio de Documentos
                                  <FileCheck className="w-4 h-4 text-brand-500" />
                               </h4>
                               <p className="text-sm text-gray-500 mt-1">
                                  Você envia fotos do seu documento oficial. Nossa tecnologia verifica a autenticidade.
                                </p>
                            </div>
                         </div>
                         {/* Step 2 */}
                         <div className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-brand-50 text-brand-600 border border-brand-100 flex items-center justify-center font-bold shadow-sm">2</div>
                            <div>
                               <h4 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                                  Validação Biométrica
                                  <Smartphone className="w-4 h-4 text-brand-500" />
                               </h4>
                               <p className="text-sm text-gray-500 mt-1">
                                  Uma selfie em tempo real comprova que você é a titular do documento, prevenindo fraudes.
                               </p>
                            </div>
                         </div>
                         {/* Step 3 */}
                         <div className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-50 text-green-600 border border-green-100 flex items-center justify-center font-bold shadow-sm">3</div>
                            <div>
                               <h4 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                                  Acesso Liberado
                                  <CheckCircle className="w-4 h-4 text-green-500" />
                               </h4>
                               <p className="text-sm text-gray-500 mt-1">
                                  Após a aprovação, você recebe o selo de verificação e acesso total à comunidade.
                               </p>
                            </div>
                         </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-gray-100">
                          <button onClick={() => navigate('/login')} className="text-brand-600 font-bold hover:text-brand-700 flex items-center group">
                             Iniciar minha verificação <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                          </button>
                      </div>
                   </div>

                   {/* Visual Badge/Mockup */}
                   <div className="bg-brand-50/50 rounded-3xl p-8 flex flex-col items-center justify-center text-center border border-gray-200 relative shadow-inner">
                        <div className="absolute top-4 right-4 animate-pulse">
                           <ShieldCheck className="w-8 h-8 text-green-500 opacity-20" />
                        </div>
                        
                        <div className="w-28 h-28 bg-white rounded-full mb-4 p-1 shadow-lg relative">
                            <img 
                               src="https://i.pinimg.com/originals/5c/bd/95/5cbd95f08713ce775464208bd3a8fda7.jpg" 
                               alt="Usuária Verificada" 
                               className="w-full h-full rounded-full object-cover"
                            />
                            <div className="absolute bottom-0 right-0 bg-green-500 text-white p-1.5 rounded-full border-4 border-white" title="Verificada">
                               <Check className="w-4 h-4" strokeWidth={3} />
                            </div>
                        </div>
                        
                        <div className="font-bold text-xl text-gray-900 flex items-center justify-center gap-2 mb-1">
                           Mariana Silva
                        </div>
                        <div className="text-sm text-gray-500 mb-6">Maquiadora Profissional</div>
                        
                        <div className="w-full bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4 flex items-center gap-4">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                               <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                               <div className="text-xs text-gray-400 font-bold uppercase">Status da Conta</div>
                               <div className="text-green-700 font-bold text-sm">Identidade Verificada</div>
                            </div>
                            <div className="ml-auto">
                               <CheckCircle className="w-5 h-5 text-green-500" />
                            </div>
                        </div>

                        <div className="text-xs text-gray-400 max-w-xs leading-tight">
                           * Exemplo de como seu perfil será exibido para outras mulheres na plataforma.
                        </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

      {/* PROVIDER CTA */}
      <div className="w-full bg-brand-900 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            
            {/* Left Content */}
            <div className="text-white">
              <span className="inline-block px-3 py-1 bg-brand-800 text-brand-100 rounded-full text-sm font-semibold mb-4 border border-brand-700">
                Para Profissionais
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
                Conquiste sua independência financeira
              </h2>
              <p className="text-lg text-brand-100 mb-8 leading-relaxed">
                Divulgue seus serviços para mulheres da sua região. Trabalhe com segurança e flexibilidade.
              </p>
              
              <ul className="space-y-4 mb-8">
                {[
                  'Clientes verificadas',
                  'Fique com 100% do valor do serviço',
                  '7 dias de teste grátis'
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center text-lg">
                    <div className="bg-brand-500 rounded-full p-1 mr-3">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Card */}
            <div className="relative">
              <div className="absolute inset-0 bg-brand-500 blur-2xl opacity-20 rounded-full transform translate-x-10 translate-y-10"></div>
              <div className="relative bg-white rounded-2xl p-8 shadow-2xl border border-gray-100 text-center">
                <div className="uppercase tracking-wide text-sm text-gray-500 font-semibold mb-2">Plano Profissional</div>
                <div className="flex items-center justify-center mb-2">
                  <span className="text-5xl font-extrabold text-gray-900">R$ 47,00</span>
                  <span className="text-gray-500 ml-2 text-left text-sm leading-tight">/mês<br/>após o teste</span>
                </div>
                <p className="text-green-600 font-medium text-sm mb-8 bg-green-50 inline-block px-3 py-1 rounded-full">
                  7 dias totalmente grátis
                </p>

                <Button 
                  onClick={() => navigate('/signup?type=prestador')}
                  className="w-full py-4 text-lg shadow-lg hover:shadow-xl transition-all bg-brand-600 hover:bg-brand-700 border-none"
                >
                  Cadastre-se Grátis
                </Button>
                <p className="text-xs text-gray-400 mt-4">
                  Cancele quando quiser.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* FAQ SECTION */}
      <div className="max-w-3xl mx-auto px-4 mt-24 mb-24 w-full">
         <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-2">
               <HelpCircle className="w-8 h-8 text-brand-600" />
               Dúvidas Frequentes
            </h2>
            <p className="text-gray-500 mt-2">Entenda como a Tramppa funciona para você.</p>
         </div>

         <div className="space-y-2">
            <FAQItem 
              question="A plataforma é realmente só para mulheres?" 
              answer="Sim. A Tramppa foi criada para oferecer um ambiente seguro e acolhedor. Tanto quem contrata quanto quem presta o serviço deve se identificar como mulher." 
            />
            
            <FAQItem 
              question="É seguro receber uma profissional em casa?" 
              answer="Priorizamos sua segurança. Exigimos verificação de identidade de todas as profissionais, incluindo documentos e reconhecimento facial. Recomendamos também verificar as avaliações deixadas por outras clientes." 
            />

            <FAQItem 
              question="Sou cliente, mas sei fazer reparos. Posso trabalhar também?" 
              answer={
                <span>
                  Claro! Muitas mulheres usam a plataforma das duas formas. 
                  <strong className="text-brand-600 block mt-2">
                     Você precisará criar um perfil específico de "Profissional" para oferecer seus serviços, garantindo que suas habilidades sejam bem divulgadas.
                  </strong>
                </span>
              } 
            />

            <FAQItem 
              question="Quanto custa para usar?" 
              answer="Para Clientes (quem contrata), o uso é gratuito. Para Profissionais, oferecemos 7 dias grátis para testar. Após esse período, cobramos uma assinatura mensal fixa de R$ 47,00 para manutenção da plataforma." 
            />

            <FAQItem 
              question="Como é feito o pagamento do serviço?" 
              answer="A Tramppa conecta você à profissional. O pagamento pelo serviço (diária, reparo, aula) é combinado e realizado diretamente entre vocês, sem taxas ou comissões da nossa parte." 
            />
         </div>
      </div>

    </div>
  );
};
