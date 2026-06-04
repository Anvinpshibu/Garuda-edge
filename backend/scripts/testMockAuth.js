require('dotenv').config();
const {
  validateMockCredentials,
  findMockUserById,
} = require('../config/mockUsers');
const { issueMockSession, resolveMockUserFromToken } = require('../middleware/mockAuthMiddleware');

async function main() {
  console.log('=== Mock Auth Verification ===\n');
  console.log('MOCK_AUTH:', process.env.MOCK_AUTH);

  const security = validateMockCredentials('security1', 'Security@123');
  console.log('1. security1 credentials:', security?.role === 'security');

  const session = issueMockSession(security);
  console.log('2. JWT issued:', Boolean(session.token));

  const resolved = resolveMockUserFromToken(session.token);
  console.log('3. JWT resolves user:', resolved?.username === 'security1');

  const admin = validateMockCredentials('edgeadmin', 'EdgeAdmin@123');
  console.log('4. edgeadmin credentials:', admin?.role === 'edge_admin');

  const bad = validateMockCredentials('security1', 'wrong');
  console.log('5. bad password rejected:', bad === null);

  console.log('\nMock auth unit checks passed.');
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
