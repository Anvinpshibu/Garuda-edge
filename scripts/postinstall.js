/**
 * GARUDA EDGE postinstall — ensure workspace deps hint
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const backendNm = path.join(root, 'backend', 'node_modules');
const frontendNm = path.join(root, 'user_interface', 'node_modules');

if (!fs.existsSync(backendNm) || !fs.existsSync(frontendNm)) {
  console.log('\n  GARUDA EDGE: Run `npm run edge:install` to install backend & frontend dependencies.\n');
}
