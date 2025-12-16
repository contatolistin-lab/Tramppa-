
import { SignupPayload, ServiceRequestPayload, User, LoginPayload, ProviderSearchResult, UserType, ChatMessage, ChatSession, Notification, FeedbackPost, ServiceRequest, Review, AccessControlData } from '../types';
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  query,
  where,
  getDocs,
  onSnapshot,
  orderBy,
  limit,
  Timestamp,
  serverTimestamp,
  writeBatch
} from "firebase/firestore";

// --- CONFIGURAÇÃO FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyDtCUkYXmD75fvwDzfguX1YMEYWmqyjErE",
  authDomain: "arrume-um-bico.firebaseapp.com",
  projectId: "arrume-um-bico",
  storageBucket: "arrume-um-bico.firebasestorage.app",
  messagingSenderId: "314385972498",
  appId: "1:314385972498:web:4676cf29f41e498bc787cb"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// --- SECURITY HELPERS ---

// Helper Global de Erro de Permissão
const handleFirestoreError = (error: any) => {
    const msg = error?.message || '';
    const code = error?.code || '';
    
    // Apenas loga erro de permissão, não trava mais a aplicação aqui
    if (
        code === 'permission-denied' || 
        msg.includes('Missing or insufficient permissions') ||
        msg.includes('permission-denied')
    ) {
        console.warn("Firestore Permission Warning:", error.message);
        return; // Retorna suavemente
    }
    
    throw error;
};

const sanitizeUserPublicProfile = (user: any): User => {
    return {
        id: user.id,
        nome: user.nome,
        cidade: user.cidade,
        estado: user.estado,
        tipo: user.tipo,
        photo: user.photo,
        categories: user.categories,
        profissao: user.profissao,
        rating: user.rating,
        review_count: user.review_count,
        descricao_profissional: user.descricao_profissional,
        verification_status: user.verification_status,
        criado_em: user.criado_em,
    } as User;
};

const sanitizeGig = (gig: any, currentUserId: string): ServiceRequest => {
    const isOwner = gig.owner_id === currentUserId;
    const isProvider = gig.provider_id === currentUserId;
    const canSeeContact = isOwner || isProvider;

    return {
        ...gig,
        contact_phone: canSeeContact ? gig.contact_phone : '(Verificado - Aceite para ver)',
        contact_email: canSeeContact ? gig.contact_email : '***@***',
        provider_id: gig.provider_id
    };
};

const mapDoc = (doc: any) => ({ id: doc.id, ...doc.data() });

const updateLocalSession = (user: User | null) => {
  if (user) {
    localStorage.setItem('ab_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('ab_user');
  }
  window.dispatchEvent(new Event('userUpdated'));
};

const getTimestamp = (obj: any, field: string = 'created_at') => {
    const val = obj[field];
    if (!val) return 0;
    if (val.seconds !== undefined) return val.seconds * 1000; 
    return new Date(val).getTime();
};

const getDateFromFirestore = (val: any): Date => {
    if (!val) return new Date();
    if (val.toDate) return val.toDate(); // Firestore Timestamp
    if (typeof val === 'string') return new Date(val); // Legacy fallback
    if (val.seconds) return new Date(val.seconds * 1000);
    return new Date();
};

// --- CORE ACCESS CONTROL LOGIC ---

/**
 * Gerencia a tabela `access_control`.
 * Implementa lógica resiliente a falhas de permissão.
 */
const manageAccessControl = async (uid: string): Promise<AccessControlData> => {
    // 1. Estado Inicial Seguro (Caso o banco falhe)
    let acData: AccessControlData = {
        trial_start: new Date(), // Usa data atual se não conseguir ler do banco
        trial_days: 7,
        subscription_status: 'trial_7_days',
        payment_status: 'unpaid',
        blocked_manual: false,
        access_enabled: true,
        blocked_reason: null
    };

    try {
        const accessRef = doc(db, 'access_control', uid);
        
        // 2. Tenta Ler do Firestore
        try {
            const snap = await getDoc(accessRef);
            if (snap.exists()) {
                const data = snap.data();
                // Merge com defaults para garantir todos campos
                acData = { ...acData, ...data };
            } else {
                // Se não existe, tentaremos criar depois (Silent create)
            }
        } catch (readErr: any) {
            console.warn("AccessControl read failed (using defaults):", readErr.code);
            // Continua usando o objeto `acData` padrão criado acima
        }

        // 3. Regras de Negócio (Cálculo em Memória)
        const now = new Date();
        const start = getDateFromFirestore(acData.trial_start);
        // Fallback para start: se for inválido, assume agora
        const safeStart = start.getTime() > 0 ? start : now;
        
        const expirationDate = new Date(safeStart.getTime() + (acData.trial_days * 24 * 60 * 60 * 1000));
        const isPaid = acData.payment_status === 'paid';
        
        let updates: Partial<AccessControlData> = {};
        let hasChanges = false;

        if (acData.blocked_manual) {
            // Bloqueio Manual vence tudo
            if (acData.access_enabled) {
                updates.access_enabled = false;
                updates.blocked_reason = "Bloqueio Manual";
                hasChanges = true;
            }
        } else if (!isPaid) {
            // Lógica de Trial
            if (now > expirationDate) {
                // Expirado
                if (acData.access_enabled || acData.subscription_status !== 'expired') {
                    updates.access_enabled = false; // AQUI DEFINIMOS O BLOQUEIO
                    updates.subscription_status = 'expired';
                    updates.blocked_reason = 'trial_expired';
                    hasChanges = true;
                }
            } else {
                // Dentro do Prazo
                if (!acData.access_enabled || (acData.subscription_status !== 'trial_7_days' && acData.subscription_status as string !== 'trial')) {
                    updates.access_enabled = true;
                    updates.subscription_status = 'trial_7_days';
                    updates.blocked_reason = null;
                    hasChanges = true;
                }
            }
        } else {
            // Pago e Ativo
            if (!acData.access_enabled || acData.subscription_status !== 'active') {
                updates.access_enabled = true;
                updates.subscription_status = 'active';
                updates.blocked_reason = null;
                hasChanges = true;
            }
        }

        // 4. Merge final em memória
        const finalData = { ...acData, ...updates };

        // 5. Tenta persistir alterações (Fire and Forget)
        if (hasChanges) {
            setDoc(accessRef, updates, { merge: true }).catch(err => {
                console.warn("AccessControl write failed (ignoring):", err.code);
            });
        }

        return finalData;

    } catch (error) {
        console.error("Critical Access Control Error:", error);
        return acData; // Retorna o default safe em caso de catástrofe
    }
};

// Helper para fundir Perfil + Access Control para o Frontend
const mergeUserAndAccess = (profile: any, access: AccessControlData): User => {
    const startDate = getDateFromFirestore(access.trial_start);
    const expirationDate = new Date(startDate.getTime() + (access.trial_days * 24 * 60 * 60 * 1000));
    const now = new Date();
    const diffTime = expirationDate.getTime() - now.getTime();
    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return {
        ...profile,
        criado_em: profile.criado_em || profile.created_at, 
        access_enabled: access.access_enabled,
        blocked_manual: access.blocked_manual,
        blocked_reason: access.blocked_reason,
        subscription_status: access.subscription_status,
        payment_status: access.payment_status,
        trial_days_left: daysLeft > 0 ? daysLeft : 0
    } as User;
};

// Gatekeeper: Validação NÃO BLOQUEANTE para Login
const ensureUserAccess = async (uid: string): Promise<User> => {
    // 1. Busca Perfil (Obrigatório)
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
        throw new Error("Perfil de usuário não encontrado.");
    }
    const profile = { id: uid, ...userSnap.data() };

    // 2. Calcula Acesso (Resiliente)
    const access = await manageAccessControl(uid);

    // 3. Regra de Exceção: Contratante é sempre free (exceto bloqueio manual)
    if (profile.tipo === 'contratante') {
        if (!access.blocked_manual) {
            access.access_enabled = true;
            access.subscription_status = 'active';
        }
    }

    // 4. RETORNA O USUÁRIO (Mesmo bloqueado)
    // O Frontend (ProtectedRoute) decidirá se mostra a tela de bloqueio
    return mergeUserAndAccess(profile, access);
};


export const api = {
  // --- AUTHENTICATION ---
  
  onUserChange: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const uid = firebaseUser.uid;
          const fullUser = await ensureUserAccess(uid);
          fullUser.token = await firebaseUser.getIdToken();
          
          updateLocalSession(fullUser);
          callback(fullUser);
        } catch (error) {
          console.error("Auth State Error:", error);
          updateLocalSession(null);
          callback(null);
        }
      } else {
        updateLocalSession(null);
        callback(null);
      }
    });
  },

  getCurrentUser: async (): Promise<User | null> => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return null;
    try {
        const user = await ensureUserAccess(firebaseUser.uid);
        return user;
    } catch (e) {
        return null;
    }
  },

  loginWithGoogle: async (): Promise<User> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const uid = user.uid;
      
      const userRef = doc(db, "users", uid);
      const docSnap = await getDoc(userRef);
      
      if (!docSnap.exists()) {
        const newProfile = {
          id: uid,
          auth_user_id: uid,
          nome: user.displayName || 'Usuário Google',
          email: user.email || '',
          telefone: '',
          cidade: '',
          estado: '',
          tipo: 'contratante',
          verification_status: 'unverified',
          categories: [],
          photo: user.photoURL || '',
          criado_em: serverTimestamp() 
        };
        await setDoc(userRef, newProfile);
      }

      await manageAccessControl(uid);
      const finalUser = await ensureUserAccess(uid);
      finalUser.token = await user.getIdToken();
      
      updateLocalSession(finalUser);
      return finalUser;
    } catch (error: any) {
      console.error("Auth Error:", error);
      throw new Error("Falha na autenticação: " + (error.message || ''));
    }
  },

  signup: async (data: SignupPayload): Promise<User> => {
    try {
      const password = data.password || '123456';
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, password);
      const user = userCredential.user;
      const uid = user.uid;

      if (data.nome) await updateProfile(user, { displayName: data.nome });

      const newProfile = {
        id: uid,
        auth_user_id: uid,
        nome: data.nome,
        email: data.email,
        telefone: data.telefone,
        cidade: data.cidade,
        estado: data.estado,
        tipo: data.tipo,
        verification_status: 'unverified',
        categories: data.categories || [],
        photo: '',
        criado_em: serverTimestamp() 
      };
      await setDoc(doc(db, "users", uid), newProfile);

      await manageAccessControl(uid);
      const finalUser = await ensureUserAccess(uid);
      finalUser.token = await user.getIdToken();

      updateLocalSession(finalUser);
      return finalUser;
    } catch (error: any) {
      throw new Error("Erro ao criar conta: " + error.message);
    }
  },

  login: async (data: LoginPayload): Promise<User> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;
      const uid = user.uid;

      const profileSnap = await getDoc(doc(db, "users", uid));
      if (!profileSnap.exists()) {
          const basicProfile = {
              id: uid,
              nome: user.displayName || 'Usuário',
              email: user.email || '',
              tipo: data.tipo_usuario || 'contratante',
              verification_status: 'unverified',
              criado_em: serverTimestamp()
          };
          await setDoc(doc(db, "users", uid), basicProfile);
      }

      await manageAccessControl(uid);
      const finalUser = await ensureUserAccess(uid);
      finalUser.token = await user.getIdToken();
      
      updateLocalSession(finalUser);
      return finalUser;
    } catch (error: any) {
      throw new Error(error.message || "Falha ao autenticar.");
    }
  },

  logout: async () => {
    await signOut(auth);
    updateLocalSession(null);
  },

  // --- ACTIONS (Todas verificam acesso, mas lançam erro se bloqueado) ---

  updateUserProfile: async (updatedUser: User): Promise<User> => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error("Usuário não autenticado");
    
    // Para ações de escrita, exigimos que o acesso esteja liberado
    const check = await ensureUserAccess(currentUser.uid);
    if (!check.access_enabled) throw new Error("Acesso bloqueado. Regularize sua conta.");

    try {
        const userRef = doc(db, "users", currentUser.uid);
        const updateData = {
          nome: updatedUser.nome,
          telefone: updatedUser.telefone,
          cidade: updatedUser.cidade,
          photo: updatedUser.photo || '',
          profissao: updatedUser.profissao || '' 
        };
        await updateDoc(userRef, updateData);
        if (updatedUser.nome) await updateProfile(currentUser, { displayName: updatedUser.nome });
        
        const finalUser = await ensureUserAccess(currentUser.uid);
        updateLocalSession(finalUser);
        return finalUser;
    } catch (error) {
        handleFirestoreError(error);
        throw error;
    }
  },

  submitVerification: async (verificationData: Partial<User>): Promise<void> => {
      const user = auth.currentUser;
      if (!user) throw new Error("Usuário não autenticado");
      
      // Permitir envio de verificação mesmo se bloqueado por trial (teoricamente)
      // Mas vamos manter a consistência
      
      try {
          const userRef = doc(db, "users", user.uid);
          const dataToUpdate = {
              ...verificationData,
              verification_status: 'pending', 
              verification_submitted_at: new Date().toISOString()
          };
          await updateDoc(userRef, dataToUpdate);
          
          const finalUser = await ensureUserAccess(user.uid);
          updateLocalSession(finalUser);
      } catch (error) {
          handleFirestoreError(error);
          throw error;
      }
  },

  // --- NETWORK / PUBLIC DATA ---
  getUserPublicProfile: async (userId: string): Promise<User | null> => {
      try {
          const profileSnap = await getDoc(doc(db, "users", userId));
          if (!profileSnap.exists()) return null;
          
          // Opcional: checar bloqueio manual
          return sanitizeUserPublicProfile({ id: userId, ...profileSnap.data() });
      } catch (e) { return null; }
  },

  getNetworkUsers: async (currentUserType: UserType): Promise<User[]> => {
    try {
        const targetType = currentUserType === 'prestador' ? 'contratante' : 'prestador';
        const q = query(collection(db, "users"), where("tipo", "==", targetType), limit(50));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => sanitizeUserPublicProfile({ id: d.id, ...d.data() }));
    } catch (e) { 
        console.warn("Network fetch error:", e); 
        return []; 
    }
  },

  // --- REVIEWS ---
  submitUserReview: async (targetId: string, rating: number, comment: string): Promise<{ newRating: number, newCount: number }> => {
    const user = auth.currentUser;
    if (!user) throw new Error("Usuário não autenticado");
    
    const check = await ensureUserAccess(user.uid);
    if (!check.access_enabled) throw new Error("Acesso bloqueado.");
    
    if (rating < 1 || rating > 5) throw new Error("Nota inválida");
    if (!comment.trim()) throw new Error("Comentário vazio");

    const reviewData: Review = {
        authorId: user.uid,
        authorName: user.displayName || 'Usuário',
        targetId: targetId,
        rating: rating,
        comment: comment.substring(0, 500),
        createdAt: serverTimestamp()
    };
    
    try {
        await addDoc(collection(db, "users", targetId, "reviews"), reviewData);

        const userRef = doc(db, "users", targetId);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
            const data = userDoc.data();
            const currentCount = Number(data.review_count) || 0;
            const currentRating = Number(data.rating) || 0;
            const newCount = currentCount + 1;
            const totalScore = (currentRating * currentCount) + rating;
            const newRating = totalScore / newCount;
            await updateDoc(userRef, { rating: newRating, review_count: newCount });
            return { newRating, newCount };
        }
    } catch(e) {
        handleFirestoreError(e);
    }
    return { newRating: rating, newCount: 1 };
  },

  getUserReviews: async (targetId: string): Promise<Review[]> => {
      try {
          const q = query(collection(db, "users", targetId, "reviews"), orderBy("createdAt", "desc"), limit(20));
          const snap = await getDocs(q);
          return snap.docs.map(d => ({ id: d.id, ...d.data() } as Review));
      } catch (e) { return []; }
  },

  // --- SERVICE REQUESTS ---

  publishRequest: async (data: ServiceRequestPayload): Promise<{ ok: boolean }> => {
    const user = auth.currentUser;
    if (!user) throw new Error("Login necessário.");
    
    const fullUser = await ensureUserAccess(user.uid);
    if (!fullUser.access_enabled) throw new Error("Acesso bloqueado.");
    
    if (fullUser.verification_status !== 'verified') {
        throw new Error("Ação bloqueada: Conta não verificada.");
    }

    const newGig = {
      ...data,
      owner_id: user.uid, 
      contact_name: fullUser.nome || user.displayName || 'Usuário', 
      contact_phone: fullUser.telefone || '', 
      contact_email: fullUser.email || user.email || '',
      date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit' }),
      created_at: serverTimestamp(), 
      status: 'open',
      updated_at: serverTimestamp()
    };
    try {
        await addDoc(collection(db, "service_requests"), newGig);
        return { ok: true };
    } catch (error) {
        handleFirestoreError(error);
        throw error;
    }
  },

  getGig: async (gigId: string): Promise<ServiceRequest | null> => {
      const user = auth.currentUser;
      try {
          const docRef = doc(db, "service_requests", String(gigId));
          const snap = await getDoc(docRef);
          if (snap.exists()) {
              const rawData = { id: snap.id, ...snap.data() };
              return sanitizeGig(rawData, user?.uid || '');
          }
          if (gigId.startsWith('dm_')) {
              return { id: gigId, title: 'Mensagem Direta', description: 'Chat privado', status: 'in_progress' } as ServiceRequest;
          }
          return null;
      } catch (e) { return null; }
  },

  acceptGig: async (gigId: string, additionalDetails: any = {}): Promise<void> => {
      const user = auth.currentUser;
      if (!user) throw new Error("Login necessário.");

      const fullUser = await ensureUserAccess(user.uid);
      if (!fullUser.access_enabled) throw new Error("Acesso bloqueado.");
      
      if (fullUser.verification_status !== 'verified') {
          throw new Error("Ação bloqueada: Verificação de identidade necessária.");
      }

      const idStr = String(gigId);
      const gigRef = doc(db, "service_requests", idStr);
      
      try {
          const gigSnap = await getDoc(gigRef);

          if (!gigSnap.exists()) throw new Error("Pedido não encontrado");
          const gigData = gigSnap.data();

          if (gigData.status && gigData.status !== 'open') throw new Error("Pedido já aceito.");
          if (gigData.owner_id === user.uid) throw new Error("Não pode aceitar próprio pedido.");

          // Dual Write
          const userGigRef = doc(db, "users", user.uid, "accepted_services", idStr);
          await setDoc(userGigRef, {
              ...gigData, 
              id: idStr,
              status: 'in_progress',
              provider_id: user.uid,
              accepted_at: new Date().toISOString(),
              timestamp: Date.now(),
              serviceValue: additionalDetails.serviceValue || '',
              serviceDate: additionalDetails.serviceDate || '',
              serviceTime: additionalDetails.serviceTime || '',
              serviceAddress: additionalDetails.serviceAddress || '',
              providerComments: additionalDetails.providerComments || ''
          });

          await updateDoc(gigRef, {
              status: 'in_progress',
              provider_id: user.uid,
              accepted_at: new Date().toISOString(),
              updated_at: serverTimestamp()
          });

          // Chat Init
          const chatRef = doc(db, "chats", idStr);
          await setDoc(chatRef, { 
              status: 'in_progress',
              lastUpdate: new Date().toISOString(),
              participants: [user.uid, gigData.owner_id]
          }, { merge: true });

          await api.chat.sendMessage({
              gigId: idStr,
              senderId: 'system',
              senderName: 'Sistema',
              receiverId: gigData.owner_id,
              content: `🔔 Serviço Iniciado! A profissional aceitou seu pedido.`,
              system: true
          });
      } catch (e) {
          handleFirestoreError(e);
          throw e;
      }
  },

  updateGigDetails: async (gigId: string, details: { serviceValue?: string, serviceDate?: string, serviceTime?: string, providerComments?: string }): Promise<void> => {
    const user = auth.currentUser;
    if (!user) throw new Error("Login necessário.");

    const check = await ensureUserAccess(user.uid);
    if (!check.access_enabled) throw new Error("Acesso bloqueado.");

    try {
        const userGigRef = doc(db, "users", user.uid, "accepted_services", gigId);
        await setDoc(userGigRef, details, { merge: true });
    } catch (e) {
        handleFirestoreError(e);
        throw e;
    }
  },

  closeService: async (gigId: string): Promise<void> => {
    await api.updateGigStatus(gigId, 'closed_pending_classification');
  },

  subscribeToAvailableGigs: (callback: (data: any[]) => void) => {
    const q = query(collection(db, "service_requests"), where("status", "==", "open"));
    return onSnapshot(q, (snapshot) => {
        const currentUser = auth.currentUser;
        const docs = snapshot.docs.map(doc => sanitizeGig({ id: doc.id, ...doc.data() }, currentUser?.uid || ''));
        docs.sort((a: any, b: any) => getTimestamp(b) - getTimestamp(a));
        callback(docs);
    }, (error) => console.warn("Subscribe Gigs Warning:", error.message));
  },

  subscribeToMyActiveGigs: (providerId: string, callback: (data: any[]) => void) => {
    const q = query(collection(db, "users", providerId, "accepted_services"), where("status", "==", "in_progress"));
    return onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(docs);
    }, (error) => console.warn("Subscribe Active Gigs Warning:", error.message));
  },

  subscribeToProviderDashboardData: (userId: string, callback: (data: any) => void) => {
    const reqRef = collection(db, "users", userId, "accepted_services");
    return onSnapshot(reqRef, (snapshot) => {
        const allProviderGigs = snapshot.docs.map(doc => {
            const data = doc.data();
            let timestamp = data.timestamp || getTimestamp(data, 'accepted_at');
            if (!timestamp) timestamp = Date.now();
            return { id: doc.id, ...data, timestamp };
        });
        
        const providerGigs = allProviderGigs.filter((g:any) => g.status !== 'deleted');
        providerGigs.sort((a: any, b: any) => b.timestamp - a.timestamp);
        
        const summary = {
            total: providerGigs.length,
            completed: providerGigs.filter((g:any) => g.status === 'completed').length,
            cancelled: providerGigs.filter((g:any) => g.status === 'cancelled').length,
            in_progress: providerGigs.filter((g:any) => g.status === 'in_progress').length,
            closed_pending: providerGigs.filter((g:any) => g.status === 'closed_pending_classification').length,
        };
        callback({ requests: providerGigs, summary });
    }, (error) => console.warn("Subscribe Dashboard Warning:", error.message));
  },
  
  subscribeToMyRequests: (userId: string, callback: (data: any[]) => void) => {
    const q = query(collection(db, "service_requests"), where("owner_id", "==", userId));
    return onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(mapDoc);
      requests.sort((a: any, b: any) => getTimestamp(b) - getTimestamp(a));
      callback(requests);
    }, (error) => console.warn("Subscribe My Requests Warning:", error.message));
  },

  updateGigStatus: async (gigId: string, newStatus: 'open' | 'completed' | 'cancelled' | 'closed_pending_classification' | 'in_progress' | 'deleted'): Promise<void> => {
    const user = auth.currentUser;
    if (!user) throw new Error("Login necessário.");
    
    // Check access
    const check = await ensureUserAccess(user.uid);
    if (!check.access_enabled) throw new Error("Acesso bloqueado.");

    const userGigRef = doc(db, "users", user.uid, "accepted_services", gigId);

    try {
        if (newStatus === 'deleted') {
            await deleteDoc(userGigRef);
            return;
        }

        await setDoc(userGigRef, { status: newStatus, updated_at: new Date().toISOString() }, { merge: true });

        const gigRef = doc(db, "service_requests", gigId);
        const updatePayload: any = { status: newStatus, updated_at: serverTimestamp() };
        if (newStatus === 'completed') updatePayload.completed_at = new Date().toISOString();
        if (newStatus === 'cancelled') updatePayload.cancelled_at = new Date().toISOString();
        
        try { await updateDoc(gigRef, updatePayload); } catch(e) {} 
        
        try {
            const chatRef = doc(db, "chats", gigId);
            await setDoc(chatRef, { status: newStatus }, { merge: true });
        } catch (e) {}

    } catch (e) {
        handleFirestoreError(e);
        throw e;
    }
  },

  notifications: {
     subscribe: (userId: string, callback: (notifs: Notification[], count: number) => void) => {
        const notifRef = collection(db, "notifications", userId, "items");
        const q = query(notifRef, orderBy("createdAt", "desc"), limit(50));
        return onSnapshot(q, (snapshot) => {
            const items = snapshot.docs.map(mapDoc) as Notification[];
            const unreadCount = items.filter(n => !n.read).length;
            callback(items, unreadCount);
        }, (error) => console.warn("Notif Subscribe Error:", error.message));
     },
     markAsRead: async (userId: string, gigId: string) => {
        try {
            const notifRef = collection(db, "notifications", userId, "items");
            const q = query(notifRef, where("reference", "==", gigId), where("read", "==", false));
            const snapshot = await getDocs(q);
            const batch = writeBatch(db);
            snapshot.docs.forEach(docSnap => batch.update(docSnap.ref, { read: true }));
            if (!snapshot.empty) await batch.commit();
        } catch (e) {
            // Ignorar erros de leitura de notificação silenciosamente
        }
     }
  },

  chat: {
    subscribeToMessages: (gigId: string, callback: (msgs: ChatMessage[]) => void) => {
      const messagesRef = collection(db, "chats", String(gigId), "messages");
      const q = query(messagesRef, orderBy("timestamp", "asc"));
      return onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage));
        callback(msgs);
      }, (error) => console.warn("Chat Subscribe Error:", error.message));
    },
    subscribeToChatMetadata: (gigId: string, callback: (data: any) => void) => {
       return onSnapshot(doc(db, "chats", String(gigId)), (doc) => {
          if (doc.exists()) callback(doc.data());
          else callback(null);
       }, (error) => console.warn("Chat Meta Error:", error.message));
    },
    sendMessage: async (msg: Omit<ChatMessage, 'id' | 'timestamp' | 'read'>) => {
       const user = auth.currentUser;
       if (!user || user.uid !== msg.senderId && !msg.system) throw new Error("Impersonation detected");

       if (!msg.system) {
           const check = await ensureUserAccess(user.uid);
           if (!check.access_enabled) throw new Error("Acesso bloqueado.");
       }

       const gigIdStr = String(msg.gigId);
       const messagesRef = collection(db, "chats", gigIdStr, "messages");
       const newMessage = { ...msg, timestamp: new Date().toISOString(), read: false };
       
       try {
           await addDoc(messagesRef, newMessage);
           
           const chatRef = doc(db, "chats", gigIdStr);
           const chatMetadata: any = {
             gigId: msg.gigId,
             lastUpdate: newMessage.timestamp,
             participants: [msg.senderId, msg.receiverId], 
             participantNames: { [msg.senderId]: msg.senderName }
           };
           if (!msg.system) chatMetadata.lastMessage = msg.content;

           await setDoc(chatRef, chatMetadata, { merge: true });

           if (!msg.system) {
               try {
                   const notifRef = collection(db, "notifications", msg.receiverId, "items");
                   await addDoc(notifRef, {
                      type: 'message',
                      title: `Nova mensagem de ${msg.senderName}`,
                      content: msg.content,
                      reference: gigIdStr,
                      offerId: gigIdStr,
                      read: false,
                      userIdReceiver: msg.receiverId,
                      createdAt: serverTimestamp()
                   });
               } catch (e) {}
           }
       } catch (error) {
           handleFirestoreError(error);
           throw error;
       }
    },
    createDirectChat: async (myId: string, otherId: string, otherName: string): Promise<string> => {
        const check = await ensureUserAccess(myId);
        if (!check.access_enabled) throw new Error("Acesso bloqueado.");

        const ids = [myId, otherId].sort();
        const chatId = `dm_${ids[0]}_${ids[1]}`;
        const chatRef = doc(db, "chats", chatId);
        
        try {
            const chatSnap = await getDoc(chatRef);
            if (!chatSnap.exists()) {
                await setDoc(chatRef, {
                    gigId: chatId,
                    gigTitle: 'Mensagem Direta',
                    participants: [myId, otherId],
                    participantNames: { [otherId]: otherName }, 
                    lastUpdate: new Date().toISOString(),
                    status: 'in_progress',
                    isDirectMessage: true
                });
            }
            return chatId;
        } catch (error) {
            handleFirestoreError(error);
            throw error;
        }
    },
    subscribeToSessions: (userId: string, callback: (sessions: ChatSession[]) => void) => {
      const chatsRef = collection(db, "chats");
      const q = query(chatsRef, where("participants", "array-contains", userId));
      return onSnapshot(q, async (snapshot) => {
        const sessions = await Promise.all(snapshot.docs.map(async d => {
            const data = d.data();
            const otherId = data.participants.find((p: string) => p !== userId);
            const otherName = data.participantNames?.[otherId] || 'Usuário';
            let gigTitle = data.gigTitle || `Serviço #${data.gigId}`;
            let ownerId = ''; 
            
            // BUSCAR FOTO
            let interlocutorPhoto = '';
            try {
                const uSnap = await getDoc(doc(db, "users", otherId));
                if (uSnap.exists()) {
                    interlocutorPhoto = uSnap.data().photo || '';
                }
            } catch(e) {}

            if (!data.isDirectMessage) {
                try {
                    const gigSnap = await getDoc(doc(db, "service_requests", String(data.gigId)));
                    if(gigSnap.exists()) {
                        const gData = gigSnap.data();
                        gigTitle = gData.title;
                        ownerId = gData.owner_id;
                    }
                } catch(e) {}
            } else {
                ownerId = otherId; // DMs don't have "owner", assume peer
            }

            return {
                gigId: data.gigId,
                gigTitle: gigTitle, 
                interlocutorId: otherId,
                interlocutorName: otherName,
                interlocutorPhoto: interlocutorPhoto, 
                lastMessage: data.lastMessage,
                unreadCount: 0, 
                lastUpdate: data.lastUpdate,
                status: data.status || 'open', 
                ownerId: ownerId 
            } as ChatSession;
        }));
        sessions.sort((a, b) => new Date(b.lastUpdate).getTime() - new Date(a.lastUpdate).getTime());
        callback(sessions);
      }, (error) => console.warn("Sessions Subscribe Error:", error.message));
    }
  },

  feedback: {
    create: async (data: Omit<FeedbackPost, 'id' | 'createdAt'>): Promise<void> => {
        try { await addDoc(collection(db, "feedback_posts"), { ...data, createdAt: serverTimestamp() }); } 
        catch (error) { handleFirestoreError(error); throw new Error("Falha ao enviar feedback."); }
    },
    getAll: async (): Promise<FeedbackPost[]> => {
        try {
            const q = query(collection(db, "feedback_posts"), orderBy("createdAt", "desc"));
            const snap = await getDocs(q);
            return snap.docs.map(d => ({ id: d.id, ...d.data() } as FeedbackPost));
        } catch(e) { 
            handleFirestoreError(e); 
            return []; 
        }
    }
  },

  createCheckout: async (user_id: string): Promise<{ checkout_url: string }> => {
    return { checkout_url: 'https://mpago.la/2Lwt6Xj' }; 
  },

  searchProviders: async (filters: any): Promise<ProviderSearchResult[]> => { return []; },

  getTopProviders: async (): Promise<ProviderSearchResult[]> => {
    const results: ProviderSearchResult[] = [];
    for (let i = 1; i <= 30; i++) {
        results.push({
            id: `top-${i}`,
            nome: `Profissional Top ${i}`,
            cidade: 'São Paulo - SP',
            categories: ['Serviços Gerais'],
            description: 'Profissional verificado.',
            rating: 5.0,
            photo: '',
            price_estimate: 'A combinar'
        });
    }
    return results;
  }
};
