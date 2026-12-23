<div align="center">

# 📖 Anotações do Caçador — Bestiário de Monster Hunter

**Um grimório interativo em estilo livro antigo inspirado nas *Hunter's Notes* de *Monster Hunter: World*, reunindo todos os 253 monstros grandes da série principal em Português (PT-BR).**

[![Site Online](https://img.shields.io/badge/Site%20Online-mh--bestiario.web.app-8b1e24?style=for-the-badge&logo=firebase&logoColor=ffca28)](https://mh-bestiario.web.app/)
[![React](https://img.shields.io/badge/React-19-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-4b2a17?style=for-the-badge&logo=vite&logoColor=e4bf6b)](https://vite.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%2B%20Auth%20%2B%20Hosting-2c160c?style=for-the-badge&logo=firebase&logoColor=ffca28)](https://firebase.google.com/)
[![PWA](https://img.shields.io/badge/PWA-Instal%C3%A1vel%20no%20Celular-6b3d18?style=for-the-badge&logo=pwa&logoColor=f5ead1)](https://mh-bestiario.web.app/)

[🌐 Acessar o Bestiário Online](https://mh-bestiario.web.app/) • [✨ Funcionalidades](#-funcionalidades) • [🦖 Cobertura da Franquia](#-cobertura-da-franquia) • [🚀 Como Rodar](#-como-rodar-localmente) • [🔥 Deploy no Firebase](#-deploy-no-firebase-plano-gratuito)

</div>

---

## 📜 Sobre o Projeto

**Anotações do Caçador** é uma aplicação web progressiva (**PWA**) construída em **React + Vite + Firebase** com estética artesanal de **livro antigo de couro e pergaminho**, organizada em **4 Tomos selecionáveis na tela inicial**:

1. **📖 Tomo I — Bestiário de Monstros**: **253 monstros grandes** da série principal (de *MHFU* até *MH Wilds*) com renders oficiais, fraquezas, hitzones, kit de preparação, **quests e tabelas de drops com porcentagem (%) por jogo**, ecologia/lore, parentes/variantes, coroas, duelo em 2 páginas e Cartão da Guilda exportável em PNG.
2. **⚔️ Tomo II — Arsenal de Armas & Combos**: **todas as 14 armas oficiais** com renders e ícones oficiais, barras de atributos, mecânicas essenciais e **combos específicos por jogo** (*MHFU*, *MHP3rd*, *MH3U*, *MH4U*, *MHGU*, *MH World/Iceborne*, *MH Rise/Sunbreak* e *MH Wilds*).
3. **🗺️ Tomo III — Atlas de Mapas Interativos**: **45 mapas aéreos reais** distribuídos pelos **8 títulos principais** com **zoom suave (`100%`–`500%`), duplo clique, arrastar/pan, tela cheia interativa, múltiplas camadas/andares**, **itens coletáveis filtráveis por área** e atalhos diretos para os monstros de cada região.
4. **🎒 Tomo IV — Compêndio de Itens & Craft**: **7.647 itens** com carregamento sob demanda para **MH Wilds, MH World/Iceborne, MH Rise, MHGU, MH4U e MHP3rd**, exibindo **receitas de craft clicáveis**, **locais de coleta por mapa/área (%)** e **monstros que dropam cada item (%)**.

- **Bilíngue (PT-BR / EN)**: alternável em **Opções → Idioma**, mantendo no modo PT-BR o nome em inglês entre parênteses para espécies e itens de caçada.

---

## ✨ Funcionalidades

### 📚 Estética de Grimório & Navegação
- **Livro Antigo em Tela Cheia (Desktop)**: ocupa 100% da janela (`100dvh`) sem scroll externo, com capa em couro alternável, cantoneiras de latão, fita marcadora vermelha e tipografia clássica (*Cinzel*, *Cinzel Decorative* e *Cormorant Garamond*).
- **Experiência Mobile com Página Virando**: abre focado no **Índice** (com filtros recolhíveis); ao tocar em um monstro, executa uma **animação 3D de página virando** e entra exclusivamente na ficha dele — com suporte a **swipe horizontal (`←` / `→`)** e **som sutil de pergaminho** sintetizado via Web Audio API (com opção de mutar).
- **Modo 2 Páginas (Prancha Ilustrada)**: expande o monstro selecionado nas duas páginas do livro aberto no computador.
- **Atalhos de Teclado**: use `←` / `→` para folhear páginas e `Esc` para fechar modais.

### ⚔️ Utilidade para a Caçada
- **Fisiologia & Fraquezas (Estilo MH World)**: matriz visual de estrelas (`★★★` a `✕`) para os 5 elementos (`Fogo`, `Água`, `Raio`, `Gelo`, `Dragão`), eficácia de estados alterados (`Veneno`, `Sono`, `Paralisia`, `Explosão`, `Atordoar`), elementos/aflições infligidos e resistências.
- **Tabela de Pontos Fracos & Partes Quebráveis (Hitzones)**: eficácia por tipo de arma (**Corte ⚔**, **Impacto 🔨**, **Projétil 🏹**) e selos de partes **Quebráveis** e **Cortáveis** (com multiplicadores exatos de *MH Wilds* + perfis anatômicos da Guilda).
- **Kit Rápido de Preparação**: recomendação automática de melhor elemento, status e itens sob medida para cada monstro (*Fruta Nula*, *Remédio Herbal*, *Carne Seca*, *Cápsula de Luz*, *Cápsula Sônica*, *Bebida Quente/Fria*, *Armadilhas* / *Mega Bomba Barril*).
- **Comparador em 2 Páginas (Duelo)**: coloque dois monstros lado a lado para comparar ameaça, comprimento, fraquezas e jogos em comum.
- **Link Direto Compartilhável**: cada monstro sincroniza a URL (`?monstro=zinogre`) e possui botão **Enviar** para compartilhar no WhatsApp/Discord.

### 🏆 Caderno Pessoal, PWA & Nuvem
- **Favoritos, Caçados, Coroas & Notas à Tinta**: marque monstros caçados, favoritos, **Coroa Miniatura / Coroa de Ouro** e escreva suas próprias anotações pessoais em um caderno pautado dentro de cada ficha.
- **Progresso & Conquistas da Guilda**: painel com **Rank do Caçador**, barras de progresso clicáveis por jogo e **8 selos de conquista desbloqueáveis**.
- **PWA Instalável no Celular**: botão **Baixar App** na barra superior mobile com suporte a instalação nativa no Android/Chrome, guia dedicado para iOS/Safari, ícones PNG próprios e Service Worker para acesso offline.
- **Login com Google + Sincronização na Nuvem**: sincroniza automaticamente seu progresso e anotações entre PC e celular usando **Firebase Authentication + Firestore**.

---

## 🦖 Cobertura da Franquia

O catálogo cobre os **253 monstros grandes** presentes nos 7 títulos de referência da série principal:

| Título | Geração | Ano |
| :--- | :--- | :---: |
| **Monster Hunter Freedom Unite** *(Gerações 1–2)* | 1ª–2ª Geração | 2008 |
| **Monster Hunter Portable 3rd** *(Yukumo)* | 3ª Geração | 2010 |
| **Monster Hunter 3 Ultimate** | 3ª Geração | 2011 |
| **Monster Hunter 4 Ultimate** | 4ª Geração | 2014 |
| **Monster Hunter Generations Ultimate** | 4ª Geração | 2017 |
| **Monster Hunter World / Iceborne** | 5ª Geração | 2018 |
| **Monster Hunter Rise / Sunbreak** | 5ª Geração | 2021 |
| **Monster Hunter Wilds** | 6ª Geração | 2025 |

---

## 🛠️ Tecnologias Utilizadas

- **Frontend**: React 19, Vite 8, CSS customizado (tema pergaminho/couro + animações 3D), Lucide Icons
- **Backend & Hospedagem**: Firebase Firestore, Firebase Authentication (Google), Firebase Hosting
- **PWA & Áudio**: Web App Manifest, Service Worker customizado (`public/sw.js`), Web Audio API
- **Qualidade**: Oxlint (0 avisos / 0 erros)
- **Pipeline de Dados**: Scripts Node.js ESM para coleta, normalização de fraquezas/hitzones e seed em lote no Firestore

---

## 📂 Estrutura do Projeto

```text
mh-bestiario/
├── public/
│   ├── icons/                     # Ícones PNG do PWA (192px, 512px, maskable)
│   ├── favicon.svg                # Brasão dourado da Guilda
│   ├── manifest.webmanifest       # Manifesto PWA
│   └── sw.js                      # Service Worker (cache offline)
├── scripts/
│   ├── fetch-raw-data.mjs         # Coleta dados brutos e URLs oficiais
│   ├── merge-catalog.mjs          # Consolida PT-BR, fraquezas e hitzones -> monsters.json
│   └── seed-firestore.mjs         # Envia os 253 monstros para o Firestore em lote
├── src/
│   ├── components/
│   │   ├── BookCover.jsx          # Capa em couro com brasão da Guilda
│   │   ├── CloudSyncModal.jsx     # Modal de Login Google e status de sincronização
│   │   ├── GuildProgressModal.jsx # Rank do Caçador, barras por jogo e selos
│   │   ├── InstallAppModal.jsx    # Instalação nativa PWA / guia iOS & Android
│   │   ├── MonsterCompareSpread.jsx # Comparador lado a lado (Duelo)
│   │   ├── MonsterDossierPage.jsx # Ficha completa, abas, hitzones, kit, notas e swipe
│   │   ├── MonsterImage.jsx       # Render oficial com fallback automático para ícone
│   │   └── MonsterIndexPage.jsx   # Índice filtrável com busca e chips elementais
│   ├── data/
│   │   └── monsters.json          # Catálogo consolidado (253 monstros em PT-BR)
│   ├── firebase/
│   │   └── config.js              # Inicialização do Firebase App, Firestore e Auth
│   ├── hooks/
│   │   └── usePwaInstall.js       # Detecção de instalação PWA (beforeinstallprompt / iOS)
│   ├── services/
│   │   └── monsterService.js      # Leitura Firestore/local e sync de progresso na nuvem
│   ├── styles/
│   │   └── grimoire.css           # Design system do livro antigo e responsividade
│   └── utils/
│       ├── hunterPrep.js          # Motor de Kit de Preparação e Progresso da Guilda
│       ├── mhConstants.js         # Traduções de espécies, elementos, aflições e jogos
│       └── pageSound.js           # Síntese de som de pergaminho via Web Audio API
├── firebase.json                  # Configuração do Hosting + headers PWA + Firestore
├── firestore.rules                # Regras de segurança (leitura pública + dados privados por UID)
├── firestore.indexes.json         # Índices compostos do Firestore
├── .env.example                   # Modelo das variáveis de ambiente do Firebase
└── .firebaserc.example            # Modelo de vínculo com o projeto Firebase
```

---

## 🚀 Como Rodar Localmente

> **Funciona sem configuração prévia:** caso não exista um `.env.local`, o aplicativo inicia automaticamente em **Modo Local** usando o catálogo completo embutido em `src/data/monsters.json`.

```bash
# 1. Clone o repositório
git clone https://github.com/GusCfer/mh-bestiario.git
cd mh-bestiario

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

*(No Windows PowerShell com política de execução restrita, use `npm.cmd` e `npx.cmd` no lugar de `npm` e `npx`.)*

### Scripts disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor local com HMR (`http://localhost:5173`) |
| `npm run build` | Gera o build otimizado de produção em `dist/` |
| `npm run preview` | Visualiza localmente o build de produção |
| `npm run lint` | Executa a verificação de código com Oxlint |
| `npm run seed:firestore` | Popula a coleção `monsters` no Firestore com os 253 monstros |
| `npm run catalog:fetch` | Rebaixa os dados brutos das APIs comunitárias |
| `npm run catalog:merge` | Recompila `src/data/monsters.json` com textos PT-BR e hitzones |

---

## 🔥 Deploy no Firebase (Plano Gratuito)

Todo o projeto roda **100% no plano gratuito (Spark)** — não é necessário ativar o plano Blaze (deixe os backups automáticos do Firestore desmarcados).

1. **Crie o projeto** no [Firebase Console](https://console.firebase.google.com/).
2. **Ative o Firestore Database** (região `southamerica-east1`, iniciando em modo de teste para o seed inicial).
3. **Ative o Login com Google** em **Authentication → Método de login → Google**.
4. **Registre um App Web (`</>`)** nas Configurações do Projeto e crie `.env.local` baseado em `.env.example`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-projeto
VITE_FIREBASE_STORAGE_BUCKET=seu-projeto.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

5. **Crie `.firebaserc`** baseado em `.firebaserc.example` com o ID do seu projeto.
6. **Popule o banco e publique** o site com as regras de segurança:

```bash
npm run seed:firestore
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting,firestore:rules,firestore:indexes
```

As regras em `firestore.rules` mantêm a coleção `monsters` em **leitura pública protegida contra escrita** e garantem que cada usuário autenticado acesse apenas o próprio documento em `users/{uid}/bestiary/hunterLog`.

---

## 🙏 Créditos & Aviso Legal

- **Fontes de dados comunitárias**: [CrimsonNynja/monster-hunter-DB](https://github.com/CrimsonNynja/monster-hunter-DB), [MHDB Wilds API](https://wilds.mhdb.io/), [MHW-DB API](https://mhw-db.com/) e Monster Hunter Wiki.
- **Aviso**: Projeto feito de fã para fã, sem fins comerciais. *Monster Hunter*, seus monstros, nomes e ilustrações são marcas registradas da **Capcom Co., Ltd.**
