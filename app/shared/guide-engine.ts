// Guide engine. Chosen 1 Dec from 3 candidates (Claude, Codex, Antigravity): all passed 14 acceptance
// + 8 hidden tests; Antigravity won on the clearest error messages. Candidates kept in app/candidates/.
import type { GuideNode, GuidePack, GuideWalker } from './types.js';

export function validatePack(
  pack: GuidePack,
  serviceIds: string[],
  textKeys: string[]
): string[] {
  const errors: string[] = [];
  const byId = new Map<string, GuideNode>();
  const serviceSet = new Set(serviceIds);
  const keySet = new Set(textKeys);

  for (const node of pack.nodes) {
    if (byId.has(node.id)) {
      errors.push(`Duplicate node id: "${node.id}"`);
    } else {
      byId.set(node.id, node);
    }
  }

  if (!byId.has(pack.start)) {
    errors.push(`Missing start node: "${pack.start}"`);
  }

  for (const node of pack.nodes) {
    if (!keySet.has(node.textKey)) {
      errors.push(`Missing text key "${node.textKey}" on node "${node.id}"`);
    }

    for (const cardId of node.cards) {
      if (!serviceSet.has(cardId)) {
        errors.push(`Unknown service/card id "${cardId}" on node "${node.id}"`);
      }
    }

    for (const choice of node.choices) {
      if (!keySet.has(choice.labelKey)) {
        errors.push(`Missing choice label key "${choice.labelKey}" on node "${node.id}"`);
      }
      if (!byId.has(choice.next)) {
        errors.push(`Choice in "${node.id}" points to missing node "${choice.next}"`);
      }
    }
  }

  // Forward reachability from start
  const reachable = new Set<string>();
  if (byId.has(pack.start)) {
    const queue: string[] = [pack.start];
    reachable.add(pack.start);

    while (queue.length > 0) {
      const id = queue.shift()!;
      const node = byId.get(id);
      if (!node) continue;

      for (const choice of node.choices) {
        if (byId.has(choice.next) && !reachable.has(choice.next)) {
          reachable.add(choice.next);
          queue.push(choice.next);
        }
      }
    }

    for (const id of byId.keys()) {
      if (!reachable.has(id)) {
        errors.push(`Unreachable node from start: "${id}"`);
      }
    }
  }

  // Backward reachability from end nodes (choices.length === 0)
  const parents = new Map<string, string[]>();
  const canEnd = new Set<string>();
  const endQueue: string[] = [];

  for (const node of byId.values()) {
    if (node.choices.length === 0) {
      canEnd.add(node.id);
      endQueue.push(node.id);
    }
    for (const choice of node.choices) {
      if (!byId.has(choice.next)) continue;
      const list = parents.get(choice.next);
      if (list) {
        list.push(node.id);
      } else {
        parents.set(choice.next, [node.id]);
      }
    }
  }

  while (endQueue.length > 0) {
    const id = endQueue.shift()!;
    const incoming = parents.get(id);
    if (!incoming) continue;

    for (const parentId of incoming) {
      if (!canEnd.has(parentId)) {
        canEnd.add(parentId);
        endQueue.push(parentId);
      }
    }
  }

  for (const id of reachable) {
    if (!canEnd.has(id)) {
      errors.push(`Node "${id}" cannot reach an end node`);
    }
  }

  return errors;
}

export function createWalker(pack: GuidePack): GuideWalker {
  const byId = new Map<string, GuideNode>();
  for (const node of pack.nodes) {
    if (!byId.has(node.id)) {
      byId.set(node.id, node);
    }
  }

  const startNode = byId.get(pack.start);
  if (!startNode) {
    throw new Error(`Missing start node: "${pack.start}"`);
  }

  const history: string[] = [startNode.id];

  const current = (): GuideNode => {
    const id = history[history.length - 1];
    const node = byId.get(id);
    if (!node) {
      throw new Error(`Missing node: "${id}"`);
    }
    return node;
  };

  const choose = (index: number): GuideNode => {
    const node = current();
    if (!Number.isInteger(index) || index < 0 || index >= node.choices.length) {
      throw new Error(`Invalid choice index ${index} for node "${node.id}"`);
    }
    const nextId = node.choices[index].next;
    const nextNode = byId.get(nextId);
    if (!nextNode) {
      throw new Error(`Missing target node "${nextId}"`);
    }
    history.push(nextNode.id);
    return nextNode;
  };

  const back = (): GuideNode => {
    if (history.length > 1) {
      history.pop();
    }
    return current();
  };

  const path = (): string[] => [...history];

  return { current, choose, back, path };
}
