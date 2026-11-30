# 🌿 EcoTech: painel web

Painel para monitorar e controlar a irrigação de uma horta. Sensores medem a umidade do solo de cada planta, e o painel mostra esses dados, avisa quando alguma planta precisa de atenção e permite ligar e desligar a irrigação, no modo automático ou no manual.

O painel tem **três níveis de dashboard** (básica, intermediária e avançada), escolhidos no cadastro e alteráveis em Configurações. Veja [Níveis de dashboard](#-níveis-de-dashboard).

Feito com **React 19 + TypeScript + Vite**. Funciona de dois jeitos:

| Modo | Quando | De onde vêm os dados |
|---|---|---|
| **API** | `VITE_API_URL` definido no `.env` | Do [backend](../backend/README.md). Login real, dados persistidos, irrigação decidida pelo servidor |
| **Simulado** | Sem `VITE_API_URL` | De `src/compartilhado/utils/mockData.ts`. Qualquer login entra e a irrigação é simulada no navegador |

> 📜 O histórico de alterações, commit a commit, está em [docs/CHANGELOG.md](docs/CHANGELOG.md).

## Telas

| Tela | O que faz |
| --- | --- |
| **Login** | Entrada com e-mail e senha, e link para o cadastro. Abre a dashboard do nível do usuário |
| **Cadastro** | Criação de conta em 4 etapas: boas-vindas, dados pessoais, escolha do nível de visualização (Básico, Intermediário ou Avançado) e confirmação |
| **Visão Geral** | Saúde da horta, umidade atual, alertas, recomendações, previsão do tempo e eficiência |
| **Dashboard** | Gráficos, consumo e economia de água, e relatório de irrigação em CSV |
| **Monitor** | Uma planta por vez: umidade, previsão, saúde, colheita e controles de irrigação (ligar/desligar, automático/manual, duração) |
| **Relatórios** | Consumo, economia, irrigações, umidade média, plantas críticas, alertas e sensores, com filtros Hoje, 7 dias, 30 dias e Personalizado. Inclui a coleta de dados com exportação em CSV |
| **Sensores** | Sensores de umidade, temperatura, luminosidade, nível da água, temperatura foliar e umidade do ar, com status e calibração |
| **Plantas** | Busca, edição dos limites de umidade e da data de plantio, culturas, fotos e exclusão |
| **Configurações** | Tema claro/escuro, perfil, nível do painel, troca de senha, notificações e logout |
| **Apple Watch** | Em telas de relógio, o app mostra só o login e o controle de irrigação |

As telas acima são as da dashboard **avançada**. As dashboards intermediária e básica têm telas próprias, mais simples (veja abaixo).

## 🎚️ Níveis de dashboard

| Nível | Para quem (escolha no cadastro) | Endereço | Código | Detalhes |
|---|---|---|---|---|
| **Básica** | Quem quer só o essencial | `/basico` | `src/basico/` | [docs/DASHBOARD_BASICA.md](docs/DASHBOARD_BASICA.md) |
| **Intermediária** | Quem acompanha a horta no dia a dia | `/intermediario` | `src/intermediario/` | [docs/DASHBOARD_INTERMEDIARIA.md](docs/DASHBOARD_INTERMEDIARIA.md) |
| **Avançada** | Quem quer todos os dados técnicos (padrão sem escolha) | `/` | `src/avancado/` | Telas da tabela acima e [docs/DASHBOARD_AVANÇADO.md](docs/DASHBOARD_AVANÇADO.md) |

- **Básica:** como está a horta (uma frase), o que fazer agora e as plantas em cartões grandes, com um botão de regar por planta (5 min, com confirmação). Sem gráficos nem termos técnicos.
- **Intermediária:** início com central de atenção, recomendações, semáforo das plantas e gráfico principal; telas de Plantas, Detalhe da planta, Irrigação e Alertas.
- O nível fica em `src/compartilhado/utils/nivel.ts`. Cada nível só enxerga as próprias telas: quem abre o endereço de outro nível vai para a tela equivalente do seu (ou para o início dele).
- Por enquanto o nível é guardado no navegador, pelo e-mail do usuário (o backend ainda não guarda o nível de conhecimento).

## Tecnologias

- **Vite**: build e servidor de desenvolvimento
- **React 19** e **React Router**: interface e navegação
- **TypeScript**: tipagem estática
- **Recharts**: gráficos
- **CSS puro** com variáveis de tema, sem framework de UI, para manter fidelidade ao design de referência
- **oxlint**: lint
- **Vitest**: testes das regras (níveis, dashboards básica e intermediária)

---

## ▶️ Como rodar

### 1. Pré-requisitos

**Node.js 20.19+ ou 22.12+** (exigência do Vite 8). Para conferir:

```bash
node -v
```

Se não tiver, instale a versão LTS em https://nodejs.org. O `npm` já vem junto.

### 2. Instalar as dependências

A partir da raiz do repositório:

```bash
cd app/frontend
npm install
```

### 3. Configurar o ambiente

```bash
cp .env.example .env
```

O `.env.example` já aponta para o backend local:

```
VITE_API_URL=http://localhost:3333
```

- **Com o backend:** suba o backend antes (veja o [README dele](../backend/README.md)) e crie uma conta em `POST /auth/register`, pelo Swagger em `http://localhost:3333/docs`. Depois entre no painel com esse e-mail e senha.
- **Sem backend:** apague a linha `VITE_API_URL` (ou deixe-a vazia). O app roda com os dados simulados e aceita qualquer e-mail e senha.

> ⚠️ O `.env` não vai para o Git (está no `.gitignore`). Não existe chave de API no front: tudo que vai no bundle é público, e a autenticação é por JWT.

### 4. Rodar em desenvolvimento

```bash
npm run dev
```

Abra http://localhost:5173. As alterações no código atualizam a tela na hora. Para parar, use `Ctrl + C`.

### Outros comandos

| Comando | O que faz |
|---|---|
| `npm run build` | Checa os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve o `dist/` localmente para conferir o build |
| `npm run lint` | Roda o oxlint |
| `npm test` | Roda os testes (Vitest) |

---

## 🔌 Modo API

`src/compartilhado/api/types.ts` define o contrato (`EcotechApi`) no vocabulário das telas. `src/compartilhado/api/index.ts` escolhe a implementação: `httpEcotechApi` quando `VITE_API_URL` existe, `mockEcotechApi` quando não.

No modo API o backend é a fonte da verdade, nas três dashboards:

- o `PlantsContext` carrega plantas, placas, culturas, ciclos de irrigação, consumo e leituras ao entrar e depois a cada 15 s;
- liga/desliga, modo, edição de planta e de cultura e calibração vão para a API e, em seguida, os dados são recarregados. Se a API recusar, a mudança otimista é desfeita;
- o último comando de irrigação de cada planta fica registrado como *enviando*, *enviado* ou *falhou*. *Enviado* quer dizer que a API aceitou, não que a placa confirmou; as dashboards básica e intermediária mostram isso ao usuário;
- a irrigação automática é decidida pelo backend a cada leitura da placa, e não no navegador;
- o access token vence em 15 minutos e é renovado sozinho com o refresh token. Se o refresh falhar, o app volta para o login.

`src/compartilhado/api/mappers.ts` é o único lugar que conhece os dois formatos: DTOs do backend, em inglês, e modelos de `src/compartilhado/types`, em português.

### O que ainda é simulado no modo API

- Previsão do tempo (`climaInicial`)
- Gráfico de umidade do Monitor (`gerarHistoricoPlanta`; o backend já tem `GET /plants/:id/readings/history`)
- Fotos das plantas, que ficam só na memória do navegador
- "Registrar leitura agora", que só recarrega as últimas leituras recebidas
- O nível da dashboard (guardado no navegador)

## 🧪 Modo simulado

Todos os dados vêm de `src/compartilhado/utils/mockData.ts` e o estado fica em memória (Context API). A irrigação é **simulada**: a cada ~1,5 s reais passa 1 minuto simulado e o solo ganha 2 pontos de umidade. A vazão simulada é de 2 L/min, e a economia é estimada em relação a uma irrigação convencional de horário fixo. O Header mostra **Dados simulados** (ou **Conectado à API** no modo API).

---

## 💧 Regras de umidade e irrigação

As mesmas regras rodam no backend (`app/backend/src/domain`) e, no modo simulado, aqui (`src/compartilhado/utils`).

- **Limites por planta** (*Plantas → Editar planta*): crítica, mínima, faixa ideal e máxima.
- **Status** (`src/compartilhado/utils/umidade.ts`): **Crítico** abaixo da crítica, **Atenção** abaixo da mínima ou acima da máxima, **Normal** no resto.
- **Automático:** liga ao detectar umidade crítica e para ao voltar à faixa ideal (ou em 20 minutos). Se o usuário desligar com o solo ainda crítico, o automático não religa até a umidade se recuperar. Nunca decide com leitura offline, travada ou desatualizada.
- **Manual:** liga por um tempo escolhido ou até ser desligado, e para se passar da máxima. O sistema só recomenda irrigar.
- **Validação antes de ligar** (`src/compartilhado/utils/irrigacao.ts`, usada pelas dashboards básica e intermediária): bloqueia se já está regando, se há um pedido em envio ou se o reservatório está abaixo do mínimo, e avisa (sem bloquear) quando o solo já passou da máxima, quando não há leitura confiável ou quando o nível do reservatório está indisponível.
- **Histórico:** cada irrigação registra data, duração, tipo, motivo, litros e a umidade antes e depois.
- **Alertas** (`src/compartilhado/utils/alertas.ts`): umidade crítica, baixa e alta, sensor offline, reservatório baixo (< 20%), temperatura elevada (> 32 °C), estresse hídrico e irrigação iniciada/concluída. Aparecem na Visão Geral, no Monitor e no sino do Header.

## 🤖 Inteligência da horta

Regras em funções puras, em `src/compartilhado/utils/analise.ts`:

| Funcionalidade | Onde aparece | Regra resumida |
|---|---|---|
| Previsão do tempo | Visão Geral | Temperatura, condição, máx./mín., probabilidade e horário da chuva (simulado) |
| Recomendações | Visão Geral | Irrigar plantas em modo manual que ficarão críticas em ≤ 3 h; adiar quando a chuva (≥ 60%) chega antes de a planta ficar crítica |
| Previsão de umidade | Monitor | Queda por hora (ajustada pela temperatura) para agora, 1 h, 2 h e 3 h, e aviso de quando atinge o nível crítico |
| Saúde da planta (0–100) | Monitor | Umidade 50%, temperatura 20%, luminosidade 15% e frequência de irrigação 15%. Saudável ≥ 80, Atenção 60–79, Crítico < 60 |
| Anomalias | Visão Geral e sino | Sensor com leitura parada há ≥ 12 h; consumo ≥ 25% acima da média; ≥ 4 irrigações em 6 h na mesma planta |
| Custo e economia | Dashboard e Relatórios | Litros × tarifa (R$ 6,48/m³ no simulado; no modo API, a tarifa vem do backend) |
| Eficiência | Visão Geral | Economia 25%, saúde 30%, sensores 15%, alertas 15% e uso inteligente da água 15% |
| Culturas | Plantas | Temperatura, luminosidade, irrigações por dia e ciclo, editáveis. Os limites de umidade continuam por planta |
| Colheita | Monitor | Data de plantio + ciclo da cultura |
| Histórico visual | Plantas | Fotos por planta ("Dia N" desde o plantio), reduzidas no navegador |

## 🧭 Roteiro IrrigaAI: o que já está coberto

| Etapa | No sistema | Falta |
|---|---|---|
| 1. Sensores e calibração | *Sensores → Calibrar*: placa Arduino (0–1023) ou ESP32 (0–4095), leitura bruta no ar (0%) e na água (100%), prévia ao vivo e validação. A calibração é gravada no backend (`PUT /devices/:id/calibration`) e a placa envia só o valor bruto | Medir seco/molhado de cada sensor real |
| 2. Manejo do solo | Faixas **Seco**, **Adequado** e **Excesso de água**, e umidade crítica por planta | Definir as faixas da cultura em campo |
| 3. Acionamento remoto | Ligar/desligar por planta pela API; o comando vai para a placa na resposta da próxima leitura | Firmware acionando a bomba |
| 4. Testes de irrigação | Cada irrigação registra a umidade antes e depois; o Monitor sugere o tempo de bomba pela resposta média medida | Resposta real do solo ao gotejamento |
| 5. Coleta de dados | *Relatórios → Dados coletados*: leituras brutas e em %, nas fases antes/durante/depois, e exportação em CSV com placa, profundidade e posição | Pedir uma leitura à placa sob demanda |
| 6. Cultura | Parâmetros por cultura, gravados no backend | Escolher a cultura de referência |
| 7. Planta e clima | Sensores de temperatura foliar e umidade do ar; alerta de estresse hídrico quando a folha fica ≥ 3 °C acima do ar | Previsão do tempo real e sensores instalados |
| 8. IA preditiva | Previsão de umidade e recomendações por faixas e tendência (`compartilhado/utils/analise.ts`) | Treinar modelos com dados reais |
| 9. Estrutura (case, solar, LoRa) | Fora do escopo do front | Protótipo físico e testes de alcance |

---

## 📁 Estrutura

```
src/
├── avancado/        # dashboard avançada
│   ├── pages/       (VisaoGeral, Dashboard, Monitor, Plantas, Sensores, Relatorios, Watch)
│   ├── components/  (AlertList, Table, IconButton)
│   └── utils/       (csv.ts)
├── intermediario/   # dashboard intermediária (/intermediario): páginas, componentes e regras testadas
├── basico/          # dashboard básica (/basico): páginas, componentes e regras testadas
├── compartilhado/   # usado pelas três dashboards
│   ├── api/         comunicação com o backend (ver abaixo)
│   ├── pages/       Login, Cadastro, Configuracoes
│   ├── components/  Button, Card, Modal, Input, Sidebar, TabBar, Header, ícones…
│   ├── layouts/     MainLayout (menu + conteúdo: Sidebar no desktop, TabBar no celular)
│   ├── context/     AuthContext (sessão e nível), ThemeContext e PlantsContext (estado da horta)
│   ├── hooks/       useHorta, useIsWatch
│   ├── types/       tipos do domínio
│   └── utils/       regras (umidade, alertas, análise, calibração, irrigação, nível), formatação e dados simulados
├── routes/          # navegação (liga as três dashboards, ver abaixo)
└── styles/          # theme.css (tokens de cor), common.css e dashboard.css
```

```
src/compartilhado/api/
  types.ts              contrato `EcotechApi` (o que as telas podem pedir)
  dto.ts                formato das respostas do backend
  mappers.ts            DTO do backend ⇄ modelos das telas
  endpoints.ts          todas as URLs da API
  session.ts            tokens da sessão (sessionStorage) e aviso de sessão expirada
  client.ts             fetch com Bearer, refresh automático no 401, timeout e `ApiError`
  ecotechApi.http.ts    implementação real (REST)
  ecotechApi.mock.ts    implementação simulada
  index.ts              exporta `ecotechApi`: HTTP se VITE_API_URL existir, senão simulado

src/routes/
  paths.ts              caminhos das telas (`ROTAS`, `ROTAS_INTER`, `ROTAS_BASICO`)
  routeConfig.ts        telas autenticadas de cada nível
  AppRoutes.tsx         monta as rotas (desktop e Apple Watch)
  ProtectedRoute.tsx    redireciona para /login sem sessão
  RotaDoNivel.tsx       mantém cada usuário nas telas do seu nível
```

### Como estender

- **Nova tela:** crie a página na pasta do nível, adicione o caminho em `routes/paths.ts` e uma linha em `routes/routeConfig.ts` (e o item no Sidebar do nível, se for aparecer no menu). O mesmo item aparece no menu lateral (desktop) e na barra inferior (celular, até 900px); use `shortLabel` se o rótulo for longo para a barra. Com mais de 5 itens, os excedentes vão para a aba **Mais**.
- **Novo endpoint:** declare em `api/endpoints.ts`, o tipo da resposta em `api/dto.ts`, o método em `api/types.ts`, a conversão em `api/mappers.ts`, e implemente em `ecotechApi.http.ts` e `ecotechApi.mock.ts`.
- `App.tsx` só monta os providers e o `AppRoutes`.

---

## 📝 Cadastro

Tela pública em `/cadastro` (link **Cadastre-se** no login; não existe na versão do Apple Watch). São exatamente 4 etapas:

1. **Boas-vindas**: logo, apresentação, botão *Começar* e link *Fazer login*.
2. **Dados pessoais**: nome completo, e-mail, usuário, senha e confirmação (com mostrar/ocultar senha).
3. **Nível de visualização** (única personalização): três cartões, Básico, Intermediário e Avançado, cada um com miniatura do painel, descrição e recursos. Só um pode ser escolhido; *Concluir cadastro* fica bloqueado até a escolha.
4. **Cadastro concluído**: confirmação e botão para a dashboard escolhida (`ROTA_INICIAL[nivel]`).

**Validação** (`cadastroValidation.ts`, por etapa): nome (mín. 3), e-mail válido, usuário (mín. 3, sem espaços), senha (mín. 6) e confirmação igual; nível obrigatório.

**Envio**: `ecotechApi.cadastrarUsuario({ nome, email, usuario, senha, nivel })`.
- Com `VITE_API_URL`: `POST /usuarios`. ⚠️ **Essa rota não existe no backend** (lá o cadastro é `POST /auth/register`, com `{ name, email, password }`, e campos extras são recusados). Por isso, no modo API o envio falha e a conta precisa ser criada pelo Swagger. Resposta esperada: `{ nome, email, usuario, nivel }`. Usuário/e-mail repetido: **409** com `{ campo: 'usuario' | 'email', mensagem }`, e a tela volta à etapa 2 com o erro no campo. Erro 400 mostra `mensagem`; falha de rede mostra aviso.
- Sem `VITE_API_URL` (modo simulado): a conta fica em `localStorage` (`ecotech-usuarios`, **sem a senha**) e usuário/e-mail repetidos também são recusados.

Depois de criada a conta, o nível é salvo (`salvarNivel`) e o usuário entra automaticamente. Em logins futuros a mesma dashboard é aberta; o nível pode ser trocado em Configurações.

**Arquivos:** `src/compartilhado/pages/Cadastro/` (`Cadastro.tsx`, `Cadastro.css`, `cadastroValidation.ts`, `niveisCadastro.ts`, `PreviewNivel.tsx`, `cadastro.test.ts`), `src/compartilhado/api/` (`cadastrarUsuario`, `ENDPOINTS.usuarios`, `ApiError.detalhe`) e `src/compartilhado/types/index.ts` (`CadastroForm.nivel`, `NovoUsuario`, `UsuarioCadastrado`).

## 🔜 Próximos passos

- Ligar o cadastro ao backend: o front envia `POST /usuarios` (com o nível escolhido), mas o backend só tem `POST /auth/register`, que hoje recebe nome, e-mail e senha. Falta alinhar a rota e o corpo; quando o backend guardar o nível, ele deve vir do perfil em vez do navegador.
- Gráfico do Monitor com o histórico real (`GET /plants/:id/readings/history`).
- Mostrar no sino os alertas gravados pelo backend (`GET /alerts`) e marcá-los como lidos.
- Telas de cadastro de planta e de placa (hoje só pelo Swagger).
- Previsão do tempo, fotos e "Registrar leitura agora" dependem de recursos que o backend ainda não tem (veja "Ainda falta" no [README do backend](../backend/README.md#ainda-falta)).
