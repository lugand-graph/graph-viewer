import * as THREE from 'three';
import type { GraphEngine } from '../engine/GraphEngine';
import type { GraphData, GraphNode, GraphEdge } from './types';

const LABEL_COLORS: Record<string, number> = {
  Concept:  0x4fc3f7,
  Context:  0x81c784,
  Node:     0xffb74d,
  default:  0xce93d8,
};

/**
 * GraphRenderer — constrói e atualiza os objetos Three.js
 * a partir dos dados do grafo (nós e arestas).
 */
export class GraphRenderer {
  private engine: GraphEngine;
  private nodeMeshes = new Map<string, THREE.Mesh>();
  private edgeLines = new Map<string, THREE.Line>();
  private positions = new Map<string, THREE.Vector3>();

  constructor(engine: GraphEngine) {
    this.engine = engine;
  }

  /** Renderiza ou atualiza o grafo completo */
  render(data: GraphData): void {
    this.clearAll();
    this.layoutForce(data.nodes);
    data.nodes.forEach(n => this.addNode(n));
    data.edges.forEach(e => this.addEdge(e));
  }

  /** Layout force-directed simples (Fruchterman-Reingold, 2D projetado em 3D) */
  private layoutForce(nodes: GraphNode[]): void {
    const area = Math.max(nodes.length * 40, 400);
    const k = Math.sqrt(area / Math.max(nodes.length, 1));

    // Posição inicial aleatória
    nodes.forEach(n => {
      if (!this.positions.has(n.id)) {
        this.positions.set(n.id, new THREE.Vector3(
          (Math.random() - 0.5) * area * 0.1,
          (Math.random() - 0.5) * area * 0.1,
          (Math.random() - 0.5) * 10,
        ));
      }
    });

    // Iterações de repulsão
    for (let iter = 0; iter < 80; iter++) {
      const disp = new Map<string, THREE.Vector3>();
      nodes.forEach(n => disp.set(n.id, new THREE.Vector3()));

      // Repulsão entre pares
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const pi = this.positions.get(nodes[i].id)!;
          const pj = this.positions.get(nodes[j].id)!;
          const delta = pi.clone().sub(pj);
          const dist = Math.max(delta.length(), 0.01);
          const force = (k * k) / dist;
          const unit = delta.normalize().multiplyScalar(force);
          disp.get(nodes[i].id)!.add(unit);
          disp.get(nodes[j].id)!.sub(unit);
        }
      }

      // Aplicar deslocamento limitado
      const limit = area * 0.005;
      nodes.forEach(n => {
        const pos = this.positions.get(n.id)!;
        const d = disp.get(n.id)!;
        const len = Math.min(d.length(), limit);
        pos.add(d.normalize().multiplyScalar(len));
      });
    }
  }

  private addNode(node: GraphNode): void {
    const color = LABEL_COLORS[node.label] ?? LABEL_COLORS.default;
    const geo = new THREE.SphereGeometry(1.2, 16, 16);
    const mat = new THREE.MeshPhongMaterial({ color, shininess: 80 });
    const mesh = new THREE.Mesh(geo, mat);

    const pos = this.positions.get(node.id) ?? new THREE.Vector3();
    mesh.position.copy(pos);
    mesh.userData = { nodeId: node.id, label: node.label, name: node.name };

    this.engine.scene.add(mesh);
    this.nodeMeshes.set(node.id, mesh);
  }

  private addEdge(edge: GraphEdge): void {
    const src = this.positions.get(edge.sourceId);
    const tgt = this.positions.get(edge.targetId);
    if (!src || !tgt) return;

    const points = [src.clone(), tgt.clone()];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: 0x546e7a,
      opacity: 0.6,
      transparent: true,
    });
    const line = new THREE.Line(geo, mat);
    line.userData = { edgeId: edge.id, type: edge.type };

    this.engine.scene.add(line);
    this.edgeLines.set(edge.id, line);
  }

  private clearAll(): void {
    this.nodeMeshes.forEach(m => {
      this.engine.scene.remove(m);
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    });
    this.edgeLines.forEach(l => {
      this.engine.scene.remove(l);
      l.geometry.dispose();
      (l.material as THREE.Material).dispose();
    });
    this.nodeMeshes.clear();
    this.edgeLines.clear();
  }
}
