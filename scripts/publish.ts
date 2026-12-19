/**
 * `pnpm release` (run by the Release workflow after a "Version packages" PR is merged; DECISIONS #117).
 * Publishes every public package whose version isn't on npm yet, then tags the release.
 *
 * Why not `changeset publish`: it publishes with `pnpm publish`, and pnpm (12.6) doesn't support npm
 * trusted publishing (OIDC), so npm answered 404. Here pnpm only packs (it turns `workspace:*` into
 * real versions) and the npm CLI publishes the tarball: npm ≥ 11.5 exchanges the workflow's OIDC
 * token itself, with provenance, and needs no npm token secret.
 *
 * `node scripts/publish.ts --dry-run` packs and runs `npm publish --dry-run` (nothing is published or tagged).
 *
 * TypeScript, run directly by Node 24 (type stripping).
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
// Dependency order: core first, react depends on it.
const PACKAGES = ['packages/core', 'packages/react'];
const dryRun = process.argv.includes('--dry-run');

const run = (cmd: string, args: string[], cwd = root) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });

function isPublished(name: string, version: string): boolean {
  try {
    const found = execFileSync('npm', ['view', `${name}@${version}`, 'version'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'], // a missing version prints a 404 we don't need
    });
    return found.trim() === version;
  } catch {
    return false; // npm view exits non-zero for a version that doesn't exist
  }
}

const out = mkdtempSync(join(tmpdir(), 'image-ultra-publish-'));
let published = 0;
try {
  for (const dir of PACKAGES) {
    const manifest = JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8')) as {
      name: string;
      version: string;
      private?: boolean;
    };
    if (manifest.private) continue;
    const id = `${manifest.name}@${manifest.version}`;
    if (isPublished(manifest.name, manifest.version)) {
      console.log(`${id} is already on npm`);
      continue;
    }
    const before = new Set(readdirSync(out));
    run('pnpm', ['pack', '--pack-destination', out], join(root, dir));
    const tarball = readdirSync(out).find((file) => !before.has(file) && file.endsWith('.tgz'));
    if (!tarball) throw new Error(`pnpm pack made no tarball for ${id}`);
    console.log(`Publishing ${id}…`);
    execFileSync(
      'npm',
      [
        'publish',
        join(out, tarball),
        '--access',
        'public',
        ...(dryRun ? ['--dry-run'] : ['--provenance']),
        // npm logs trusted-publishing (OIDC) failures only at verbose level, then just says 404.
        '--loglevel',
        'verbose',
      ],
      { cwd: root, stdio: 'inherit' },
    );
    published++;
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}

// Git tags for the new versions; changesets/action reads the "New tag:" lines to push them and
// create the GitHub releases.
if (dryRun) console.log(`Dry run: ${published} package(s) would be published.`);
else if (published) execFileSync('pnpm', ['changeset', 'tag'], { cwd: root, stdio: 'inherit' });
else console.log('Nothing to publish.');
