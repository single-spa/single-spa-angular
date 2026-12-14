// ng-packagr writes `"type": "module"` into the published package.json, but the Webpack config
// transformer is compiled to CommonJS. Without a nested `"type": "commonjs"` Node loads
// `lib/webpack/index.js` as an ES module and fails with "exports is not defined".
const fs = require('fs');
const path = require('path');

const libDir = path.resolve(process.argv[2] || 'lib/lib');

fs.mkdirSync(libDir, { recursive: true });
fs.writeFileSync(
  path.join(libDir, 'package.json'),
  JSON.stringify({ type: 'commonjs' }, null, 2) + '\n',
);
