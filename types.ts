
export type UserType = 'contratante' | 'prestador';

// Status padronizados conforme solicitado, incluindo suporte a legado 'trial'
export type SubscriptionStatus = 'trial_7_days' | 'active' | 'blocked' | 'expired' | 'pending' | 'none' | 'trial';

export type PaymentStatus = 'paid' | 'unpaid';

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface Address {
  cep: string;
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  complemento?: string;
}

// Estrutura Estrita da coleção access_control/{userId}
export interface AccessControlData {
  // Campos Obrigatórios para Regras de Negócio e Security Rules
  trial_start: any; // Firestore Timestamp
  trial_days: number; // Inicial: 7
  subscription_status: SubscriptionStatus; // Inicial: "trial_7_days"
  payment_status: PaymentStatus; // Inicial: "unpaid"
  blocked_manual: boolean; // Inicial: false
  
  // Campos de Controle da Aplicação (Derivados ou Auxiliares)
  access_enabled: boolean;
  blocked_reason: string | null;
}

export interface User {
  id: string; 
  auth_user_id?: string;
  nome: string;
  email: string;
  telefone: string;
  cidade: string;
  estado?: string;
  tipo: UserType; 
  
  // Propriedades injetadas via access_control (Read-Only no Frontend)
  access_enabled: boolean;
  blocked_manual: boolean;
  trial_days_left?: number; // Calculado no front/back para exibição
  blocked_reason?: string | null;
  subscription_status?: SubscriptionStatus;
  payment_status?: PaymentStatus;
  
  // Padronização: Timestamp do Firestore
  criado_em: any; // Substitui created_at
  
  categories?: string[]; 
  photo?: string;
  
  // Token apenas em memória/Sessão, nunca no Firestore
  token?: string;
  
  // Campo Novo
  profissao?: string;

  // Novos campos de verificação
  verification_status: VerificationStatus; // Obrigatório
  cpf?: string;
  data_nascimento?: string;
  endereco?: Address;
  documento_frente?: string; // Base64
  documento_verso?: string; // Base64
  selfie?: string; // Base64
  
  // Prestador Específico
  descricao_profissional?: string;
  disponivel_para_servicos?: boolean;

  // Campos para Rede/Avaliação
  rating?: number;
  review_count?: number;
}

export interface ServiceRequest {
  id?: string; // Firestore IDs são strings
  title: string;
  description: string;
  city: string;
  neighborhood: string;
  urgency: 'baixa' | 'media' | 'alta';
  contact_name: string;
  contact_phone?: string; // Deve ser ocultado para prestadores
  contact_email?: string; // Deve ser ocultado para prestadores
  date?: string;
  owner_id?: string;
  // Status atualizados incluindo o novo fluxo de fechamento
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'deleted' | 'closed_pending_classification';
  
  // Campos de ciclo de vida do serviço
  provider_id?: string;
  accepted_at?: string;
  closed_at?: string; // Momento que o prestador fechou
  completed_at?: string;
  cancelled_at?: string;

  // Campos detalhados pelo Prestador no aceite
  serviceValue?: string;
  serviceDate?: string;
  serviceTime?: string;
  serviceAddress?: string;
  providerComments?: string;

  created_at?: any; // Firestore Timestamp
  updated_at?: any;
}

export interface ServiceRequestPayload extends ServiceRequest {}

export interface ChatMessage {
  id?: string;
  gigId: string | number;
  senderId: string;
  senderName: string;
  receiverId: string;
  content: string;
  timestamp: string;
  read?: boolean;
  system?: boolean; // Identifica mensagens de sistema
}

export interface ChatSession {
  gigId: string | number;
  gigTitle: string;
  interlocutorId: string;
  interlocutorName: string;
  interlocutorPhoto?: string;
  lastMessage: string;
  unreadCount: number;
  lastUpdate: string;
  status?: 'open' | 'in_progress' | 'completed' | 'deleted' | 'closed_pending_classification';
  ownerId?: string; // CRUCIAL: ID do dono do pedido para lógica de botão
}

export interface Notification {
  id: string;
  userIdReceiver: string;
  type: 'message';
  reference: string; // gigId ou conversationId
  offerId: string;
  title: string;
  content: string;
  read: boolean;
  createdAt: any;
}

export interface FeedbackPost {
  id?: string;
  userId: string;
  userType: UserType;
  type: 'sugestao' | 'reclamacao';
  target: 'plataforma' | 'prestador' | 'contratante';
  targetName?: string;
  content: string;
  createdAt: any;
}

export interface SignupPayload {
  nome: string;
  email: string;
  telefone: string;
  cidade: string;
  estado: string;
  tipo: UserType;
  categories?: string[];
  password?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  tipo_usuario?: UserType;
}

export interface Review {
  id?: string;
  authorId: string;
  authorName: string;
  targetId: string;
  rating: number;
  comment: string;
  createdAt: any;
}

export interface ProviderSearchResult {
  id: string;
  nome: string;
  cidade: string;
  categories: string[];
  description: string;
  rating: number;
  photo?: string;
  portfolio_image?: string;
  price_estimate?: string;
  phone?: string;
  email?: string;
  reviews?: any[];
}
