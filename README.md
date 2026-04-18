# graph-viewer

Frontend de visualização 3D da plataforma Graph — Three.js + TypeScript + Vite.

Renderiza em tempo real os nós e arestas retornados pela `graph-api` usando WebGL, com layout force-directed automático e câmera interativa.

## Stack

| | |
|---|---|
| Renderização 3D | Three.js 0.184.0 |
| Linguagem | TypeScript 5.x |
| Build / Dev server | Vite 8.0.4 |
| Node.js | 22.12.0 (via nvm, ver `.nvmrc`) |

## Pré-requisitos

- Node.js 22.12.0 (`nvm install` usa o `.nvmrc` automaticamente)
- `graph-api` rodando em `localhost:8080` (ou viewer usa fallback offline)

## Rodar em modo dev

```bash
nvm use          # usa a versão do .nvmrc
npm install
npm run dev
# → http://localhost:5173
```

## Build para produção

```bash
npm run build    # gera dist/
npm run preview  # preview local do build
```

## Variáveis de Ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080` | URL base da graph-api |

Criar arquivo `.env` na raiz do projeto (copiando `.env.example` se existir):

```bash
echo "VITE_API_URL=http://localhost:8080" > .env
```

## Estrutura

```
src/
├── main.ts              ← Entry point — inicializa GraphEngine
├── style.css            ← Estilos globais (fundo escuro, fullscreen)
├── api/
│   └── graphApi.ts      ← fetchGraph() com fallback offline automático
├── engine/
│   └── GraphEngine.ts   ← Cena Three.js, câmera, renderer, OrbitControls
└── graph/
    ├── GraphRenderer.ts ← Nós (SphereGeometry) + arestas (Line) + force layout
    └── types.ts         ← GraphNode, GraphEdge, GraphData
```

## Funcionamento

1. `GraphEngine` cria a cena, câmera perspectiva e renderer WebGL
2. `graphApi.fetchGraph()` chama `GET /api/graph` — retorna `{ nodes, edges }`
3. `GraphRenderer` cria esferas coloridas por tipo de nó:
   - **Concept** → azul (`#4488ff`)
   - **Context** → verde (`#44cc44`)
   - **Node** → vermelho (`#ff4444`)
4. Layout **Fruchterman-Reingold** force-directed com 80 iterações posiciona os nós
5. `OrbitControls` permite pan, zoom e rotação com mouse/touch
6. Se a API estiver offline, um grafo demo embutido é renderizado automaticamente

## Próximas Funcionalidades

- [ ] Raycasting — hover mostra tooltip com nome do nó
- [ ] Click em nó — painel lateral com propriedades
- [ ] Labels 3D sobre os nós (`THREE.Sprite`)
- [ ] Filtro por tipo de nó

## ADRs Relacionadas

- [ADR-001 — Three.js para visualização](../graph-docs/adr/ADR-001-threejs-visualization.md)
