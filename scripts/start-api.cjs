const fs = require('fs');
const path = require('path');
const Module = require('module');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

function resolveLayout() {
  const repoRoot = path.join(__dirname, '..');
  const localBase = path.join(repoRoot, 'apps', 'api-gateway');
  const localMain = path.join(localBase, 'dist/apps/api-gateway/src/main.js');
  if (fs.existsSync(localMain)) {
    return { base: localBase, main: localMain };
  }

  const dockerMain = path.join(repoRoot, 'dist/apps/api-gateway/src/main.js');
  if (fs.existsSync(dockerMain)) {
    return { base: repoRoot, main: dockerMain };
  }

  throw new Error('Could not locate compiled api-gateway output. Run: pnpm --filter @hcloud/api-gateway build');
}

const { base, main } = resolveLayout();
const packages = ['config', 'logger', 'telemetry', 'security', 'tenant-context', 'database', 'fhir'];
const aliases = Object.fromEntries(
  packages.map((name) => [`@hcloud/${name}`, path.join(base, 'dist/packages', name, 'src/index.js')]),
);

const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  if (aliases[request]) {
    return aliases[request];
  }
  return resolveFilename.call(this, request, parent, isMain, options);
};

require(main);
