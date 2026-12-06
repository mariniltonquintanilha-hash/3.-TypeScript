# Zenith Productivity - AI Task & Habit Tracker

Este é um aplicativo de produtividade construído com React, TypeScript e Vite. Ele ajuda os usuários a gerenciar tarefas, hábitos e metas semanais, com um painel de insights alimentado por IA.

## Configuração e Execução

1.  **Instale as dependências:**
    ```bash
    npm install
    ```

2.  **Crie um arquivo `.env.local`:**
    Crie um arquivo chamado `.env.local` na raiz do projeto e adicione sua chave de API do Gemini:
    ```
    GEMINI_API_KEY="SUA_CHAVE_DE_API_AQUI"
    ```

3.  **Inicie o servidor de desenvolvimento:**
    ```bash
    npm run dev
    ```
    O aplicativo estará disponível em `http://localhost:3000`.

## Estrutura do Projeto

```
/
├── .env.local          # Carrega as variáveis de ambiente (GEMINI_API_KEY)
├── .gitignore          # Arquivos e pastas ignorados pelo Git
├── App.tsx             # Componente principal da aplicação
├── components/         # Componentes reutilizáveis da aplicação
│   ├── AIInsightPanel.tsx # Painel de insights de IA
│   ├── Sidebar.tsx     # Barra lateral de navegação
│   └── StatCard.tsx    # Cartão de estatísticas
├── constants.tsx       # Constantes e dados iniciais
├── index.html          # Ponto de entrada HTML
├── index.tsx           # Ponto de entrada do React
├── package.json        # Dependências e scripts do projeto
├── README.md           # Este arquivo
├── services/           # Serviços, como a integração com a API do Gemini
│   └── geminiService.ts
├── tsconfig.json       # Configurações do TypeScript
├── types.ts            # Tipos e interfaces do TypeScript
└── vite.config.ts      # Configurações do Vite
```

## Arquivos Principais

*   **`App.tsx`**: O componente raiz que gerencia o estado principal do aplicativo, incluindo tarefas, hábitos e metas. Ele também lida com a lógica de renderização para as diferentes seções do aplicativo.

*   **`components/`**: Esta pasta contém os componentes React reutilizáveis:
    *   **`AIInsightPanel.tsx`**: Um componente que provavelmente usa a API do Gemini para fornecer insights e sugestões com base nos dados do usuário.
    *   **`Sidebar.tsx`**: A barra de navegação lateral que permite ao usuário alternar entre as diferentes visualizações (Dashboard, Tarefas, Hábitos, Metas).
    *   **`StatCard.tsx`**: Um cartão usado para exibir estatísticas importantes no painel.

*   **`constants.tsx`**: Exporta constantes usadas em todo o aplicativo, como dados iniciais para tarefas, hábitos e metas, e as definições dos ícones SVG.

*   **`types.ts`**: Contém as definições de tipo do TypeScript para as principais estruturas de dados do aplicativo, como `Task`, `Habit` e `WeeklyGoal`.

*   **`vite.config.ts`**: Arquivo de configuração do Vite. Ele define a porta do servidor, as variáveis de ambiente e os aliases de caminho.

*   **`index.tsx`**: O ponto de entrada para o aplicativo React, onde o componente `App` é renderizado no DOM.

*   **`index.html`**: O modelo HTML principal.

*   **`services/geminiService.ts`**: Este arquivo provavelmente contém a lógica para interagir com a API do Google Gemini, enviando os dados do usuário e recebendo os insights de IA.