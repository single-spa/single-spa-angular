import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { findUp } from './find-up';

describe('findUp', () => {
  let root: string;
  let project: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'single-spa-angular-'));
    project = path.join(root, 'apps', 'shop');
    fs.mkdirSync(project, { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  const touch = (...segments: string[]) => {
    const file = path.join(root, ...segments);
    fs.writeFileSync(file, '{}');
    return file;
  };

  test('should find a file in the starting directory', () => {
    const file = touch('apps', 'shop', 'angular.json');

    expect(findUp('angular.json', project)).toBe(file);
  });

  test('should find a file in a parent directory', () => {
    const file = touch('nx.json');

    expect(findUp('nx.json', project)).toBe(file);
  });

  test('should prefer the closest directory over the order of the names', () => {
    touch('angular.json');
    const file = touch('apps', 'workspace.json');

    expect(findUp(['angular.json', 'workspace.json'], project)).toBe(file);
  });

  test('should prefer the first name within the same directory', () => {
    const file = touch('angular.json');
    touch('workspace.json');

    expect(findUp(['angular.json', 'workspace.json'], project)).toBe(file);
  });

  test('should return null when the file does not exist up to the root', () => {
    expect(findUp(`${path.basename(root)}.json`, project)).toBeNull();
  });
});
