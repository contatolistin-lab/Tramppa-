# Tramppa - Admin Panel

Este projeto é um painel administrativo seguro para visualizar dados da planilha Google Sheets do SaaS "Tramppa".

## Pré-requisitos

- Node.js v18+
- Conta de Serviço do Google Cloud (Service Account) com acesso à API Google Sheets.
- Acesso à planilha ID `1jFJ8nE_Tg5KrEg3a23NP3EQVUeLObHHn8dqNpKWq4-I`.

## Configuração

1. **Instale as dependências**:
   ```bash
   npm install
   ```

2. **Configure as Variáveis de Ambiente**:
   Crie um arquivo `.env` na raiz baseado no `.env.example`:
   
   - **ADMIN_PASSWORD_HASH**: Gere um hash bcrypt para sua senha desejada.
     Executar no terminal: 
     ```bash
     node -e "console.log(require('bcrypt').hashSync('sua_senha_secreta', 10))"
     ```
     Copie o resultado (começa com `$2b$...`) para o `.env`.
   
   - **GOOGLE_PRIVATE_KEY**: Cole a chave privada inteira do JSON da Service Account, incluindo os `\n`.
   
   - **GOOGLE_SERVICE_ACCOUNT_EMAIL**: O email da conta de serviço (ex: `admin@projeto.iam.gserviceaccount.com`).
   
   - **Compartilhe a Planilha**: Vá no Google Sheets (`1jFJ8nE_Tg5KrEg3a23NP3EQVUeLObHHn8dqNpKWq4-I`) e compartilhe (botão Share) com o email da Service Account como "Leitor" (Viewer).

## Execução

**Modo Desenvolvimento:**
```bash
npm run dev
```

**Modo Produção:**
```bash
npm start
```

Acesse o painel em: `http://localhost:3000/login.html`

## Funcionalidades

- **Login Seguro**: Autenticação via JWT.
- **Dashboard**: KPIs de faturamento, totais de usuários e últimos cadastros.
- **Base de Dados**: Visualização tabular de todos os dados da planilha.
- **Exportação**: Download dos dados em formato CSV.
- **Cache**: Os dados são cacheados por 5 minutos para evitar limites da API do Google.

## Segurança

- Nenhuma chave privada é exposta ao navegador (frontend).
- O Frontend só se comunica com este Backend.
- Todas as rotas de dados (`/admin/*`) exigem o Header `Authorization: Bearer <token>`.