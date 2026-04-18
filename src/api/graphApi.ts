import type { GraphData } from '../graph/types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export async function fetchGraph(): Promise<GraphData> {
  const res = await fetch(`${API_BASE}/api/graph`);
  if (!res.ok) throw new Error(`Graph API error: ${res.status}`);
  return res.json() as Promise<GraphData>;
}

export async function createNode(label: string, name: string, context: string) {
  const res = await fetch(`${API_BASE}/api/graph/nodes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ label, name, context }),
  });
  if (!res.ok) throw new Error(`Create node error: ${res.status}`);
  return res.json();
}

export async function createEdge(
  sourceId: string,
  targetId: string,
  type: string,
  weight = 1.0
) {
  const res = await fetch(`${API_BASE}/api/graph/edges`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sourceId, targetId, type, weight }),
  });
  if (!res.ok) throw new Error(`Create edge error: ${res.status}`);
  return res.json();
}
