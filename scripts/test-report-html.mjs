import { writeFile } from 'node:fs/promises';
import { relative } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value) {
  return stripVTControlCharacters(String(value)).replace(/[&<>"']/g, char => entities[char]);
}

function duration(milliseconds) {
  return milliseconds >= 1000 ? `${(milliseconds / 1000).toFixed(2)} s` : `${milliseconds.toFixed(1)} ms`;
}

function renderFile({ file, tests, output, error }, expand) {
  const failed = tests.filter(test => test.status === 'Failed').length;
  const rows = tests.map(({ name, status, time, detail }) => `
    <li class="test">
      <span class="badge${status === 'Failed' ? ' fail' : status === 'Passed' ? ' pass' : ''}">${status}</span>
      <span>${escapeHtml(name)}</span>
      <span class="time">${time}</span>
      ${detail ? `<pre class="test-detail">${escapeHtml(detail)}</pre>` : ''}
    </li>`).join('');
  const log = output.length ? `<details class="output">
    <summary>Test output</summary><pre>${escapeHtml(output.join('\n'))}</pre>
  </details>` : '';

  return `<details class="file"${expand || failed || error ? ' open' : ''}>
    <summary>${escapeHtml(file)} <span class="file-count">${tests.length} ${tests.length === 1 ? 'result' : 'results'}${failed ? ` · ${failed} failed` : ''}${error ? ' · Suite error' : ''}</span></summary>
    ${error ? `<pre>${escapeHtml(error)}</pre>` : ''}${rows ? `<ul>${rows}</ul>` : ''}${log}
  </details>`;
}

function displayPath(path) {
  return relative(process.cwd(), path).replaceAll('\\', '/');
}

const statuses = { passed: 'Passed', failed: 'Failed', todo: 'To do', pending: 'Skipped', skipped: 'Skipped', disabled: 'Skipped' };

export default class JestHtmlReporter {
  files = [];

  onTestFileStart({ path }) {
    console.log(`Running ${displayPath(path)}`);
  }

  onTestCaseResult(_file, { fullName, status, duration: elapsed }) {
    const time = elapsed == null ? '' : ` (${duration(elapsed)})`;
    console.log(`  ${statuses[status] ?? status} ${fullName}${time}`);
  }

  onTestFileResult(_test, result) {
    this.files.push({
      file: displayPath(result.testFilePath),
      tests: result.testResults.map(test => ({
        name: test.fullName,
        status: statuses[test.status] ?? test.status,
        time: test.duration == null ? '' : duration(test.duration),
        detail: test.failureMessages.join('\n\n'),
      })),
      // Jest clears each console buffer after notifying all reporters.
      output: (result.console ?? []).map(entry => `${entry.type}: ${entry.message}`),
      error: result.testExecError && (result.failureMessage || result.testExecError.message),
    });
  }

  async onRunComplete(_contexts, totals) {
    await writeFile(process.env.JEST_HTML_REPORT_PATH, renderReport(this.files, totals), 'utf8');
  }
}

function renderReport(files, totals) {
  const counts = [
    ['Tests', totals.numTotalTests], ['Passed', totals.numPassedTests], ['Failed', totals.numFailedTests],
    ['Skipped', totals.numPendingTests], ['To do', totals.numTodoTests],
  ];
  if (totals.numRuntimeErrorTestSuites) counts.push(['Suite errors', totals.numRuntimeErrorTestSuites]);
  const summary = counts.map(([label, count]) => `<div><dt>${label}</dt><dd>${count}</dd></div>`).join('');
  const failed = totals.numFailedTests || totals.numFailedTestSuites || totals.snapshot.failure;
  const status = totals.wasInterrupted ? 'Interrupted' : failed ? 'Failed' : 'Passed';
  const reports = files.sort((a, b) => a.file.localeCompare(b.file))
    .map(file => renderFile(file, files.length === 1)).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Employee Portal Jest test report</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; color: #162138; background: #f3f5f8; font: 1rem/1.55 system-ui, sans-serif; }
    main { max-width: 68rem; margin: auto; padding: clamp(1rem, 4vw, 3rem); }
    header { border-bottom: 2px solid #162138; padding-bottom: 1.25rem; }
    h1, h2 { line-height: 1.15; letter-spacing: -.025em; margin: 0 0 .65rem; }
    h1 { font-size: clamp(1.7rem, 4vw, 2.6rem); }
    h2 { font-size: 1.25rem; }
    header p { margin: 0; color: #495772; }
    dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr)); margin: 1.25rem 0 2rem; gap: 1px; background: #d5dce7; border: 1px solid #d5dce7; }
    dl div { background: #fff; padding: .75rem 1rem; }
    dt { color: #495772; font-size: .85rem; }
    dd { margin: 0; font-weight: 650; font-size: 1.5rem; font-variant-numeric: tabular-nums; }
    .file { background: #fff; border: 1px solid #d5dce7; margin: 0 0 .6rem; }
    summary { cursor: pointer; padding: .75rem 1rem; overflow-wrap: anywhere; }
    summary:focus-visible { outline: 2px solid #1d4ed8; outline-offset: -3px; }
    .file > summary { font-size: .875rem; font-weight: 600; }
    .file-count { margin-left: .5rem; font: .85rem system-ui, sans-serif; color: #495772; }
    ul { margin: 0; padding: 0; list-style: none; }
    .test { display: grid; grid-template-columns: 4.25rem minmax(0, 1fr) auto; align-items: baseline; gap: .5rem; padding: .65rem 1rem; border-top: 1px solid #e3e8f0; overflow-wrap: anywhere; }
    .badge { display: inline-block; width: fit-content; padding: .1rem .4rem; border-radius: .2rem; font: 650 .73rem/1.5 system-ui, sans-serif; background: #e8edf5; color: #334155; }
    .pass { background: #dcf2e5; color: #14532d; }
    .fail { background: #fee2e2; color: #991b1b; }
    .time { color: #495772; font-size: .8rem; font-variant-numeric: tabular-nums; }
    pre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: .8rem; margin: 0; padding: .75rem; background: #f3f5f8; }
    .test-detail { grid-column: 1 / -1; }
    .output { border-top: 1px solid #e3e8f0; }
    .output pre { margin: 0 1rem 1rem; }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>Employee Portal Jest test report</h1>
      <p><span class="badge ${status === 'Passed' ? 'pass' : 'fail'}">${status}</span> · ${duration(Date.now() - totals.startTime)}</p>
    </header>
    <dl aria-label="Run summary">${summary}</dl>
    <h2>Test files</h2>
    ${reports || '<p>No test results were recorded.</p>'}
  </main>
</body>
</html>`;
}
