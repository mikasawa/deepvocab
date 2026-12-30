import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

const ROOT = path.resolve(import.meta.dirname, '../../../..');
const WORKFLOWS = path.join(ROOT, '.github/workflows');
const read = (file: string) => readFileSync(path.join(WORKFLOWS, file), 'utf8');

describe('GitHub workflows', () => {
  it('find a pnpm version: pnpm/action-setup reads only the packageManager field', () => {
    const manifest = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as {
      packageManager: string;
      devEngines: { packageManager: { name: string; version: string } };
    };
    const { name, version } = manifest.devEngines.packageManager;
    expect(manifest.packageManager).toBe(`${name}@${version}`);
    for (const file of readdirSync(WORKFLOWS)) {
      expect(read(file), file).toContain('uses: pnpm/action-setup@v4');
    }
  });

  it('publish only from a version tag, and always compare it with the versions', () => {
    const release = read('release.yml');
    expect(release).toMatch(/publish:\n {4}if: startsWith\(github\.ref, 'refs\/tags\/v'\)/);
    expect(release).toMatch(/curl --fail [^\n]*vocab\.json[\s\S]*pnpm --filter deepvocab publish/);
    expect(release).toMatch(/- name: Verify tag matches [^\n]*\n {8}run:/);
  });
});
