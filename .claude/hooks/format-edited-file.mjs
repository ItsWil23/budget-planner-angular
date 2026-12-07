// Claude Code PostToolUse hook: formats the file that was just edited with Prettier.
// It must never block Claude Code: every failure is reported on stderr with exit code 0.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = fileURLToPath(new URL('../../', import.meta.url));
const prettierBin = join(projectDir, 'node_modules', 'prettier', 'bin', 'prettier.cjs');

try {
  const filePath = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path;

  if (typeof filePath === 'string' && isInProject(filePath)) {
    // Running from the project root makes Prettier apply .prettierignore.
    const result = spawnSync(
      process.execPath,
      [prettierBin, '--write', '--ignore-unknown', resolve(projectDir, filePath)],
      { cwd: projectDir, encoding: 'utf8', timeout: 30_000 },
    );

    if (result.error) {
      throw result.error;
    }
    if (result.status !== 0) {
      throw new Error(result.stderr);
    }
  }
} catch (error) {
  process.stderr.write(`format-edited-file: ${error.message}\n`);
}

// Files outside the project are not covered by .prettierignore: leave them untouched.
function isInProject(filePath) {
  const path = relative(projectDir, resolve(projectDir, filePath));
  return path !== '' && path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}
