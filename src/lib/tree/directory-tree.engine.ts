// Directory selection computes ranges in tree traversal order using the configured key field.

import { getTreeChildren } from './tree.engine';
import type { TreeFieldNames, TreeKey } from './tree.types';

// DirectoryTree/dictUtil Ant Design 6.7.3; MIT, vendor/LICENSE.ant-design.
function traverse<Data extends object>(
  nodes: readonly Data[],
  visit: (node: Data) => boolean,
  fieldNames?: TreeFieldNames
) {
  for (const node of nodes) {
    if (visit(node)) traverse(getTreeChildren(node, fieldNames), visit, fieldNames);
  }
}

// Look up the configured key without treating zero as absent.
function nodeKey(node: object, fieldNames?: TreeFieldNames): TreeKey | undefined {
  const key: unknown = Reflect.get(node, fieldNames?.key || 'key');
  return typeof key === 'string' || typeof key === 'number' || typeof key === 'bigint'
    ? key : undefined;
}

// Collect the directory range between both endpoints in traversal order.
export function getDirectoryRangeKeys<Data extends object>(
  treeData: readonly Data[],
  expandedKeys: readonly TreeKey[],
  startKey: TreeKey | null | undefined,
  endKey: TreeKey | null | undefined,
  fieldNames?: TreeFieldNames
): TreeKey[] {
  if (startKey == null || endKey == null) {
    return [];
  }
  if (startKey === endKey) {
    return [startKey];
  }

  const expanded = new Set(expandedKeys);
  const keys: TreeKey[] = [];
  let record: 'none' | 'start' | 'end' = 'none';

  traverse(treeData, node => {
    if (record === 'end') {
      return false;
    }
    const key = nodeKey(node, fieldNames);
    if (key === undefined) {
      return false;
    }
    if (key === startKey || key === endKey) {
      keys.push(key);
      if (record === 'none') {
        record = 'start';
      }
      else {
        record = 'end';
        return false;
      }
    }
    else if (record === 'start' && !Reflect.get(node, 'disabled')
      && Reflect.get(node, 'selectable') !== false) {
      keys.push(key);
    }
    return expanded.has(key);
  }, fieldNames);

  return keys;
}

/** selectedNodes follows the order of the full tree regardless of key order. */
export function getDirectorySelectedNodes<Data extends object>(
  treeData: readonly Data[],
  keys: readonly TreeKey[],
  fieldNames?: TreeFieldNames
): Data[] {
  const remaining = new Set(keys);
  const nodes: Data[] = [];

  traverse(treeData, node => {
    const key = nodeKey(node, fieldNames);
    if (key !== undefined && remaining.delete(key)) {
      nodes.push(node);
    }
    return remaining.size > 0;
  }, fieldNames);

  return nodes;
}
