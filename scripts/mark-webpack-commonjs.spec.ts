import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

const root = path.resolve(__dirname, '..');
const script = path.join(__dirname, 'mark-webpack-commonjs.js');

describe('build:webpack', () => {
  let published: string;

  beforeEach(() => {
    // Mimic the published layout: ng-packagr writes a root package.json with "type": "module",
    // and tsc emits CommonJS into `lib/webpack`.
    published = fs.mkdtempSync(path.join(os.tmpdir(), 'ssa-webpack-'));
    fs.writeFileSync(path.join(published, 'package.json'), '{"type":"module"}');
    fs.mkdirSync(path.join(published, 'lib/webpack'), { recursive: true });
    fs.writeFileSync(
      path.join(published, 'lib/webpack/index.js'),
      'Object.defineProperty(exports, "__esModule", { value: true });\nexports.default = 1;\n',
    );
  });

  afterEach(() => {
    fs.rmSync(published, { recursive: true, force: true });
  });

  const load = () => {
    // `node -e` evaluates in a CommonJS context that hides the bug, so require from a .cjs file.
    const loader = path.join(path.dirname(published), `${path.basename(published)}-loader.cjs`);
    fs.writeFileSync(
      loader,
      `process.stdout.write(String(require(${JSON.stringify(path.join(published, 'lib/webpack'))}).default))`,
    );
    try {
      return execFileSync(process.execPath, [loader], { encoding: 'utf8', stdio: 'pipe' }).trim();
    } finally {
      fs.rmSync(loader, { force: true });
    }
  };

  it('is run by the build:webpack script', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

    expect(pkg.scripts['build:webpack']).toContain('scripts/mark-webpack-commonjs.js');
  });

  it('lets Node load the compiled CommonJS under a "type": "module" package', () => {
    execFileSync(process.execPath, [script, path.join(published, 'lib')]);

    expect(load()).toBe('1');
  });

  it('fails to load without the marker (the bug)', () => {
    expect(() => load()).toThrow(/exports is not defined/);
  });
});
