/**
 * Temporary demo flag: RELAX_EDGE_NODE_VALIDATION=true skips ONLINE-only enforcement
 * for edge login scope checks. Org/branch/node matching is unchanged.
 */

let relaxedWarningLogged = false;

function isRelaxedEdgeNodeValidation() {
  return process.env.RELAX_EDGE_NODE_VALIDATION === 'true';
}

function logRelaxedModeOnce() {
  if (isRelaxedEdgeNodeValidation() && !relaxedWarningLogged) {
    relaxedWarningLogged = true;
    console.warn('[EDGE TEST MODE] Relaxed node validation enabled');
  }
}

function isEdgeNodeStatusEligible(edgeNode) {
  if (!edgeNode?.isActive) return false;

  logRelaxedModeOnce();
  if (isRelaxedEdgeNodeValidation()) return true;

  return edgeNode.status === 'ONLINE';
}

module.exports = {
  isRelaxedEdgeNodeValidation,
  logRelaxedModeOnce,
  isEdgeNodeStatusEligible,
};
