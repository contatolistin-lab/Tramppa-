
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { ClientDashboard } from './pages/ClientDashboard';
import { ProviderDashboard } from './pages/ProviderDashboard';
import { TopProviders } from './pages/TopProviders';
import { Profile } from './pages/Profile';
import { RoleSelection } from './pages/RoleSelection';
import { Notifications } from './pages/Notifications';
import { MyRequests } from './pages/MyRequests';
import { Feedback } from './pages/Feedback'; 
import { AdminFeedback } from './pages/AdminFeedback'; 
import { Verification } from './pages/Verification';
import { Network } from './pages/Network'; // Novo Import
import { AcceptedServices } from './pages/AcceptedServices'; // Nova Página de Gerenciamento
import { ProtectedRoute } from './components/ProtectedRoute';

// Componente para decidir se mostra a Home ou redireciona para a Seleção
const RootHandler: React.FC = () => {
  const userString = localStorage.getItem('ab_user');
  const user = userString ? JSON.parse(userString) : null;

  if (user && user.token) {
    // Se logado, vai para a escolha (Quiz)
    return <Navigate to="/start" replace />;
  }

  return <Home />;
};

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<RootHandler />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Navigate to="/login" replace />} />
          
          <Route path="/search" element={<Navigate to="/start" replace />} />
          
          <Route 
            path="/notifications" 
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/my-requests" 
            element={
              <ProtectedRoute>
                <MyRequests />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/network" 
            element={
              <ProtectedRoute>
                <Network />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/accepted-services" 
            element={
              <ProtectedRoute allowedTypes={['prestador']}>
                <AcceptedServices />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/feedback" 
            element={
              <ProtectedRoute>
                <Feedback />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/feedback" 
            element={
              <ProtectedRoute>
                <AdminFeedback />
              </ProtectedRoute>
            } 
          />

          {/* NOVA ROTA DE VERIFICAÇÃO */}
          <Route 
            path="/verification" 
            element={
              <ProtectedRoute>
                <Verification />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/start" 
            element={
              <ProtectedRoute>
                <RoleSelection />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/top-providers" 
            element={
              <ProtectedRoute>
                <TopProviders />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/client" 
            element={
              <ProtectedRoute>
                <ClientDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/provider" 
            element={
              <ProtectedRoute>
                <ProviderDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route path="/checkout/success" element={
            <div className="text-center mt-20">
              <h2 className="text-2xl font-bold text-green-600">Pagamento Confirmado!</h2>
              <p>Sua assinatura está ativa. Volte para o dashboard.</p>
              <a href="#/provider" className="mt-4 inline-block text-brand-600 underline">Voltar</a>
            </div>
          } />
          <Route path="/checkout/failure" element={
             <div className="text-center mt-20">
             <h2 className="text-2xl font-bold text-red-600">Pagamento Falhou</h2>
             <p>Tente novamente ou entre em contato.</p>
             <a href="#/provider" className="mt-4 inline-block text-brand-600 underline">Voltar</a>
           </div>
          } />
          <Route path="/checkout/pending" element={
             <div className="text-center mt-20">
             <h2 className="text-2xl font-bold text-yellow-600">Pagamento Pendente</h2>
             <p>Estamos processando. Assim que confirmar, seu acesso será liberado.</p>
             <a href="#/provider" className="mt-4 inline-block text-brand-600 underline">Voltar</a>
           </div>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
