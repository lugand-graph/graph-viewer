import './style.css';
import { GraphEngine } from './engine/GraphEngine';
import { GraphRenderer } from './graph/GraphRenderer';
import { fetchGraph } from './api/graphApi';

const container = document.getElementById('app') as HTMLElement;

// Inicializa motor Three.js
const engine = new GraphEngine(container);
const renderer = new GraphRenderer(engine);
engine.start();

// Carrega dados do grafo e renderiza
async function loadGraph() {
  try {
    const data = await fetchGraph();
    renderer.render(data);
    updateStatus(`${data.nodes.length} nós · ${data.edges.length} arestas`);
  } catch (_err) {
    // API indisponível: renderiza grafo de exemplo
    renderer.render({
      nodes: [
        { id: 'n1', label: 'Concept', name: 'Graph',   context: 'math', properties: {}, createdAt: '' },
        { id: 'n2', label: 'Concept', name: 'Node',    context: 'math', properties: {}, createdAt: '' },
        { id: 'n3', label: 'Concept', name: 'Edge',    context: 'math', properties: {}, createdAt: '' },
        { id: 'n4', label: 'Context', name: 'Neo4j',   context: 'db',   properties: {}, createdAt: '' },
        { id: 'n5', label: 'Context', name: 'Quarkus', context: 'api',  properties: {}, createdAt: '' },
      ],
      edges: [
        { id: 'e1', sourceId: 'n1', targetId: 'n2', type: 'CONTAINS', weight: 1, properties: {}, createdAt: '' },
        { id: 'e2', sourceId: 'n1', targetId: 'n3', type: 'CONTAINS', weight: 1, properties: {}, createdAt: '' },
        { id: 'e3', sourceId: 'n4', targetId: 'n1', type: 'STORES',   weight: 1, properties: {}, createdAt: '' },
        { id: 'e4', sourceId: 'n5', targetId: 'n4', type: 'CONNECTS', weight: 1, properties: {}, createdAt: '' },
      ],
    });
    updateStatus('Demo — API offline');
  }
}

function updateStatus(msg: string) {
  const el = document.getElementById('status');
  if (el) el.textContent = msg;
}

loadGraph();
