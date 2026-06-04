/**
 * GARUDA EDGE seeder — shared scope and default auth user definitions
 */
const DEFAULT_SCOPE = {
  organizationId: process.env.SEED_ORG_ID || 'org_garuda_001',
  branchId: process.env.SEED_BRANCH_ID || 'branch_hq_001',
  edgeNodeId: process.env.SEED_EDGE_NODE_ID || 'edge_node_001',
};

const AUTH_SEED_USERS = [
  {
    externalUserId: 'usr_security_001',
    username: 'security1',
    password: 'Security@123',
    role: 'security',
  },
  {
    externalUserId: 'usr_edge_admin_001',
    username: 'edgeadmin',
    password: 'EdgeAdmin@123',
    role: 'edge_admin',
  },
];

const PROVISIONED_BY = 'garuda_edge_auth_seeder';

module.exports = {
  DEFAULT_SCOPE,
  AUTH_SEED_USERS,
  PROVISIONED_BY,
};
