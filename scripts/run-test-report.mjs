import { execFile, spawn } from 'node:child_process';
import { mkdir, readdir, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, dirname, relative, resolve } from 'node:path';

const require = createRequire(import.meta.url);

async function main() {
  const args = process.argv.slice(2);
  const targets = args.filter(arg => arg !== '--no-open');
  if (targets.length > 1 || targets[0]?.startsWith('-')) {
    throw new Error('Usage: pnpm test:report [unit|browser|path/to/test.mjs] [--no-open]');
  }

  const selection = targets[0] ?? 'unit';
  const selectedFile = resolve(selection);
  const browserFile = relative('tests/browser', dirname(selectedFile)) === '' && selectedFile.endsWith('.browser.mjs');
  const shouldOpen = !args.includes('--no-open');
  if (selection === 'browser' || browserFile) {
    const browserArgs = [require.resolve('@playwright/test/cli'), 'test'];
    if (browserFile) {
      const filenamePattern = basename(selectedFile).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      browserArgs.push(`(?:^|/)tests/browser/${filenamePattern}$`);
    }
    const result = await runNode(browserArgs, {
      ...process.env,
      PLAYWRIGHT_HTML_OPEN: shouldOpen ? 'always' : 'never',
    });
    process.exitCode = result.code ?? 1;
    return;
  }

  const unitSuite = selection === 'unit';
  const files = unitSuite
    ? (await readdir('tests/unit')).filter(name => name.endsWith('.test.mjs')).sort().map(name => resolve('tests/unit', name))
    : [selectedFile];
  if (!files.length || (!unitSuite && !(await stat(files[0]).catch(() => null))?.isFile())) {
    throw new Error(`No test files found for ${selection}`);
  }

  const reportDir = 'tests/artifacts/test-reports';
  await mkdir(reportDir, { recursive: true });
  const stamp = new Date().toISOString().replaceAll(':', '-');
  const label = basename(selection, '.mjs').replace(/[^\w.-]/g, '-');
  const reportPath = resolve(reportDir, `${label}-${stamp}-${process.pid}.html`);
  const testArgs = [
    '--test',
    '--test-reporter=spec',
    '--test-reporter-destination=stdout',
    '--test-reporter=./scripts/test-report-html.mjs',
    `--test-reporter-destination=${reportPath}`,
    ...files,
  ];

  console.log(`Running ${files.length} test file${files.length === 1 ? '' : 's'}`);
  for (const file of files) console.log(`  ${relative(process.cwd(), file)}`);
  console.log();

  const result = await runNode(testArgs);

  process.exitCode = result.code ?? 1;
  console.log(`\nTest run finished (${result.signal ?? `exit code ${process.exitCode}`})`);
  const report = await stat(reportPath).catch(() => null);
  if (!report?.size) throw new Error('The test runner did not produce an HTML report.');

  console.log(`HTML report: ${reportPath}`);
  if (shouldOpen) openReport(reportPath);
}

function runNode(args, env = process.env) {
  return new Promise((resolveResult, reject) => {
    const child = spawn(process.execPath, args, { stdio: 'inherit', env });
    child.once('error', reject);
    child.once('close', (code, signal) => resolveResult({ code, signal }));
  });
}

function openReport(path) {
  const commands = {
    win32: ['powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
      `$ErrorActionPreference = 'Stop'; Start-Process -FilePath '${path.replaceAll("'", "''")}'`]],
    darwin: ['open', [path]],
  };
  const [command, args] = commands[process.platform] ?? ['xdg-open', [path]];
  execFile(command, args, { windowsHide: true, timeout: 10_000 }, error => {
    if (error) console.error('Could not open the report automatically. Open the HTML file printed above.');
  });
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode ||= 1;
}
