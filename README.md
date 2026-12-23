# Anotações do Caçador — Bestiário Completo de Monster Hunter

Um bestiário interativo em **React + Vite + Firebase** com estética de **livro antigo / grimório de pergaminho** inspirada nas *Anotações do Caçador* (*Hunter's Notes*) de **Monster Hunter: World**.

Contém **253 monstros grandes** da série principal (de *Monster Hunter Freedom Unite* até *Monster Hunter Wilds*), todos em **Português (PT-BR)** mantendo os nomes originais dos monstros, com **ilustrações oficiais em alta resolução**, ícones clássicos da Guilda, matriz de fraquezas elementais e de status, ecologia/história, dicas táticas de caça, habitats e aparições por jogo.

---

## Funcionalidades

- **Estética de Grimório Antigo**: Capa em couro costurado com brasão da Guilda, páginas em pergaminho envelhecido, fita marcadora de cetim, cantoneiras de latão e tipografia clássica (*Cinzel* & *Cormorant Garamond*).
- **253 Monstros Grandes da Série Principal**: Cobertura completa de *MHFU*, *MH3U*, *MH4U*, *MHGU*, *MH World / Iceborne*, *MH Rise / Sunbreak* e *MH Wilds*.
- **Imagem Oficial de Cada Monstro + Lightbox**: Render oficial ao abrir qualquer ficha, com ampliação em tela cheia ao clicar.
- **Abas Estilo MH World**:
  - **História**: Resumo das Anotações do Caçador, ecologia/lore detalhado, nota tática da Guilda e habitats.
  - **Fraquezas & Kit**: Estrelas elementais, estados alterados, **Tabela de Pontos Fracos & Partes Quebráveis (Corte / Impacto / Projétil)** e **Kit Rápido de Preparação para a Caçada** automático.
  - **Jogos**: Linha do tempo de todos os títulos principais em que o monstro aparece.
  - **Notas**: Registro de **Coroas Mini / Ouro** e **Anotações Pessoais à Tinta** por monstro.
- **Comparador em 2 Páginas (Duelo)**: Coloque dois monstros lado a lado para comparar ameaça, tamanho, fraquezas e jogos em comum.
- **Caderno de Progresso & Conquistas**: Rank do Caçador, barras de progresso por título e selos desbloqueáveis da Guilda.
- **Mobile First + PWA Instalável**: Navegação de página única com **animação 3D de página virando**, **gesto de swipe (`←` / `→`)**, **som sutil de pergaminho** (mutável), botão **Baixar App** na barra superior mobile e link direto compartilhável (`?monstro=zinogre`).
- **Firebase Completo (Firestore + Auth Google + Hosting)**: Funciona em **Modo Local** imediatamente e sincroniza Favoritos, Caçados, Coroas e Anotações Pessoais na nuvem entre PC e celular ao ativar **Authentication → Google** no Firebase Console.

---

## Como Rodar Localmente (Modo Preview)

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`. Sem credenciais do Firebase configuradas, o site carrega automaticamente o catálogo local completo (`src/data/monsters.json`).

---

## Como Conectar e Hospedar no Firebase

### 1. Crie o projeto no Firebase Console
1. Acesse [console.firebase.google.com](https://console.firebase.google.com/) e crie um projeto.
2. Em **Criação → Firestore Database**, clique em **Criar banco de dados** (escolha a região `southamerica-east1` — São Paulo — e inicie no modo de teste para facilitar o seed).
3. Em **Criação → Authentication → Começar → Método de login**, ative o provedor **Google**, informe seu e-mail de suporte e clique em **Salvar**.
4. Em **Configurações do Projeto → Seus aplicativos**, registre um **App Web** (`</>`) e copie o objeto `firebaseConfig`.

### 2. Configure as variáveis de ambiente
Copie `.env.example` para `.env.local` e preencha suas chaves:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 3. Popule o banco Firestore com todos os 253 monstros
No Console do Firestore, libere temporariamente a regra de escrita durante o seed (ou use modo teste), e execute:

```bash
npm run seed:firestore
```

Todos os 253 monstros serão gravados na coleção `monsters` no Firestore em lote.

### 4. Faça o deploy do site + regras de segurança no Firebase Hosting
Instale a CLI do Firebase (caso ainda não tenha) e faça login:

```bash
npm install -g firebase-tools
firebase login
```

Copie `.firebaserc.example` para `.firebaserc` informando o ID do seu projeto Firebase, faça o build e publique:

```bash
npm run build
firebase deploy --only hosting,firestore:rules,firestore:indexes
```

Após o deploy das `firestore.rules`, a coleção `monsters` fica em **leitura pública** e **escrita protegida**!
