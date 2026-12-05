import { LIMITS } from '../../../../../backend/src/knowledge/conditional/contract.js';
import { DIA_CHI } from '../../../../../backend/src/engine/constants.js';
import { getPalaceById } from '../../../../../backend/src/engine/palaceCatalog.js';
import { normalizedFacts } from '../../../../../backend/src/knowledge/conditional/chartFacts.js';
import { evaluateSemanticCondition, factsForChart } from '../../../../../backend/src/knowledge/semantics/condition.js';
import { castLocalChart } from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { isPlainRecord, snapshotData } from '../../../../../backend/src/knowledge/semantics/plainSnapshot.js';

const branchNames = DIA_CHI.slice(1);
const birthKeys = ['day', 'month', 'year', 'hour', 'gender'];
const unresolved = (reason) => ({ status: 'UNRESOLVED', reason });

function validLeaf(node) {
  if (!isPlainRecord(node) || Object.keys(node).length !== 2) return false;
  if (node.op === 'body_palace') return typeof node.target === 'string' && getPalaceById(node.target)?.kind === 'function';
  if (node.op === 'birth_year_branch') {
    const { branches } = node;
    return Array.isArray(branches) && branches.length > 0 && branches.length <= 12
      && new Set(branches).size === branches.length && branches.every((branch) => branchNames.includes(branch));
  }
  return false;
}

function invalidNatalOperand(node) {
  if (!isPlainRecord(node)) return false; // The condition compiler rejects malformed nodes.
  if (node.op === 'body_palace' || node.op === 'birth_year_branch') return !validLeaf(node);
  if (node.op === 'and' || node.op === 'or') return Array.isArray(node.items) && node.items.some(invalidNatalOperand);
  return node.op === 'not' && invalidNatalOperand(node.item);
}

// Private integration entry point. Reuse the condition compiler for the tree and opt into the two natal leaves for this cast.
export function evaluateNatalCondition(rawTree, rawBirthInput) {
  const tree = snapshotData(rawTree, { nodes: 2048, depth: LIMITS.depth * 2, keys: 128, string: 256 });
  if (!tree.ok || invalidNatalOperand(tree.value)) return unresolved('INVALID_LEAF');
  const birthInput = snapshotData(rawBirthInput, { nodes: 8, depth: 1, keys: 5, string: 16 });
  if (!birthInput.ok || !isPlainRecord(birthInput.value) || !birthKeys.every((key) => Object.hasOwn(birthInput.value, key))) {
    return unresolved('INVALID_BIRTH_INPUT');
  }

  let chart;
  try {
    chart = castLocalChart(birthInput.value).normalizedChart;
  } catch {
    return unresolved('CAST_UNAVAILABLE');
  }
  if (chart.calendar?.certainty !== 'COMPUTED' || chart.calendar.lunarYearUncertain !== false) {
    return unresolved('CALENDAR_UNCERTAIN');
  }
  const facts = factsForChart(chart);
  if (!facts.ok) return unresolved('CHART_FACTS_UNAVAILABLE');

  const resolvers = {
    body_palace: ({ target }, trustedFacts) => {
      const body = normalizedFacts(trustedFacts)?.palaces.find((palace) => palace.isThan);
      if (!body) return 'UNRESOLVED';
      return body.functionId === target ? 'MATCH' : 'NO_MATCH';
    },
    birth_year_branch: ({ branches }) => {
      const { chiIndex, chiName } = chart.lunar;
      if (!Number.isInteger(chiIndex) || !branchNames.includes(chiName) || DIA_CHI[chiIndex] !== chiName) {
        return 'UNRESOLVED';
      }
      return branches.includes(chiName) ? 'MATCH' : 'NO_MATCH';
    },
  };
  const { status, reasons } = evaluateSemanticCondition(tree.value, facts, { resolvers });
  if (reasons.some((reason) => ['INVALID_LEAF', 'MALFORMED_NODE', 'UNKNOWN_OPERATOR', 'BLOCKED_OPERATOR', 'TREE_LIMIT'].includes(reason))) {
    return unresolved('INVALID_LEAF');
  }
  return status === 'UNRESOLVED' ? unresolved('FACT_UNAVAILABLE_OR_INCONSISTENT') : { status, reason: null };
}

export function evaluateNatalFact(rawLeaf, rawBirthInput) {
  const leaf = snapshotData(rawLeaf, { nodes: 16, depth: 2, keys: 12, string: 32 });
  if (!leaf.ok || !validLeaf(leaf.value)) return unresolved('INVALID_LEAF');
  return evaluateNatalCondition(leaf.value, rawBirthInput);
}
