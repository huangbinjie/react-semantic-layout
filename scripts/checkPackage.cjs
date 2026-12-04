const { execFileSync } = require('node:child_process');
const { cpSync, mkdirSync, mkdtempSync, rmSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const native = join(root, 'native');
const fixture = mkdtempSync(join(native, '.package-check-'));

try {
  const [pack] = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', fixture], {
    cwd: root,
    encoding: 'utf8',
  }));
  const installedPackage = join(fixture, 'node_modules', 'react-semantic-layout');
  mkdirSync(installedPackage, { recursive: true });
  execFileSync('tar', ['-xzf', join(fixture, pack.filename), '-C', installedPackage, '--strip-components=1']);
  cpSync(join(native, 'package-check'), fixture, { recursive: true });

  const run = (file, args) => execFileSync(process.execPath, [join(native, 'node_modules', file), ...args], {
    cwd: fixture,
    stdio: 'inherit',
  });
  const tscOptions = ['--noEmit', '--strict', '--skipLibCheck', '--jsx', 'react-jsx', '--target', 'es2022', '--types', 'react'];
  run('typescript/bin/tsc', [...tscOptions, '--module', 'esnext', '--moduleResolution', 'bundler', 'imports.tsx']);
  run('typescript/bin/tsc', [...tscOptions, '--module', 'commonjs', '--moduleResolution', 'node', 'imports.tsx']);
  run('jest/bin/jest.js', ['--runInBand', '--no-watchman']);
} finally {
  rmSync(fixture, { recursive: true });
}
