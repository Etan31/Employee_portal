import { relative } from 'node:path';
import { inspect, stripVTControlCharacters } from 'node:util';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value) {
  return stripVTControlCharacters(String(value)).replace(/[&<>"']/g, char => entities[char]);
}

function duration(milliseconds) {
  return milliseconds >= 1000 ? `${(milliseconds / 1000).toFixed(2)} s` : `${milliseconds.toFixed(1)} ms`;
}

function renderFile(file, { tests, output }, expand) {
  const failed = tests.filter(test => test.status === 'Failed').length;
  const rows = tests.map(({ name, status, time, detail }) => `
    <li class="test">
      <span class="badge${status === 'Failed' ? ' fail' : status === 'Passed' ? ' pass' : ''}">${status}</span>
      <span>${escapeHtml(name)}</span>
      <span class="time">${time}</span>
      ${detail ? `<pre class="test-detail">${escapeHtml(detail)}</pre>` : ''}
    </li>`).join('');
  const log = output.length ? `<details class="output">
    <summary>Test output</summary><pre>${escapeHtml(output.join(''))}</pre>
  </details>` : '';

  return `<details class="file"${expand || failed ? ' open' : ''}>
    <summary>${escapeHtml(file)} <span class="file-count">${tests.length} ${tests.length === 1 ? 'result' : 'results'}${failed ? ` · ${failed} failed` : ''}</span></summary>
    ${rows ? `<ul>${rows}</ul>` : ''}${log}
  </details>`;
}

export default async function* htmlReporter(events) {
  const files = new Map();
  const totals = {};
  let success;

  for await (const { type, data } of events) {
    if (type === 'test:summary' && !data.file) {
      success = data.success;
      Object.assign(totals, data.counts, { duration_ms: data.duration_ms });
      continue;
    }

    if (type === 'test:diagnostic' && !data.file) {
      // Node 20 reports its run totals through diagnostics.
      const count = /^(tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) (\d+(?:\.\d+)?)$/.exec(data.message);
      if (count) {
        const [, label, value] = count;
        const keys = { pass: 'passed', fail: 'failed' };
        totals[keys[label] ?? label] = Number(value);
        continue;
      }
    }

    if (!['test:pass', 'test:fail', 'test:stdout', 'test:stderr', 'test:diagnostic'].includes(type)) continue;
    const source = data.entryFile ?? data.file;
    const file = source ? relative(process.cwd(), source).replaceAll('\\', '/') : 'Test runner';
    if (!files.has(file)) files.set(file, { tests: [], output: [] });
    const group = files.get(file);

    if (type === 'test:pass' || type === 'test:fail') {
      const error = data.details?.error;
      const status = data.skip ? 'Skipped' : data.todo ? 'To do' : type === 'test:pass' ? 'Passed' : 'Failed';
      const reason = data.skip || data.todo;
      const detail = error ? inspect(error.cause ?? error, { depth: 4 }) : typeof reason === 'string' ? reason : '';
      group.tests.push({
        name: data.name === source || data.name.replaceAll('\\', '/') === file ? 'File execution' : data.name,
        status,
        time: data.details?.duration_ms == null ? '' : duration(data.details.duration_ms),
        detail,
      });
    } else {
      group.output.push(type === 'test:diagnostic' ? `${data.message}\n` : data.message);
    }
  }

  const counts = [
    ['Tests', totals.tests], ['Passed', totals.passed], ['Failed', totals.failed],
    ['Skipped', totals.skipped], ['To do', totals.todo], ['Cancelled', totals.cancelled],
  ];
  const summary = counts.filter(([, count]) => count !== undefined)
    .map(([label, count]) => `<div><dt>${label}</dt><dd>${count}</dd></div>`).join('');
  const result = success ?? (!totals.failed && !totals.cancelled);
  const status = result ? 'Passed' : 'Failed';
  const reports = Array.from(files).sort(([a], [b]) => a.localeCompare(b))
    .map(([file, group]) => renderFile(file, group, files.size === 1 || file === 'Test runner')).join('');

  yield `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Employee Portal test report</title>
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
      <h1>Employee Portal test report</h1>
      <p><span class="badge ${result ? 'pass' : 'fail'}">${status}</span>${totals.duration_ms == null ? '' : ` · ${duration(totals.duration_ms)}`}</p>
    </header>
    <dl aria-label="Run summary">${summary}</dl>
    <h2>Test files</h2>
    ${reports || '<p>No test results were recorded.</p>'}
  </main>
</body>
</html>`;
}
