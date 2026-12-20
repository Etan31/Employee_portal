import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from '../../client/src/hooks/auth.hooks.jsx';
import { DataTable, DetailPanel, ConfirmDialog } from '../../client/src/components/SharedUI.jsx';
import '../../client/src/styles/global.css';
import '../../client/src/layouts/DashboardLayout/DashboardLayout.css';

function Controls() {
  const [selected, setSelected] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [mode, setMode] = useState('ready');
  const [clicks, setClicks] = useState(0);
  const [draft, setDraft] = useState('');
  return <main id="nx-main-content" tabIndex={-1} className="nx-layout">
    <div className="nx-content">
      <h1>Shared control checks</h1>
      <label htmlFor="table-state">Table state</label><select id="table-state" value={mode} onChange={event => setMode(event.target.value)}>{['ready', 'loading', 'empty', 'error'].map(value => <option key={value}>{value}</option>)}</select>
      <DataTable caption="Fictional records" columns={[{ key: 'name', label: 'Name' }, { key: 'action', label: 'Action', render: () => <button onClick={() => setClicks(value => value + 1)}>Inline action</button> }]}
        rows={mode === 'empty' ? [] : [{ id: 'fictional-record-1', name: 'Fictional record' }]} onRowClick={setSelected}
        loading={mode === 'loading'} error={mode === 'error' ? 'Records failed to load.' : null} onRetry={() => setMode('ready')} />
      <p role="status">Inline actions: {clicks}</p>
      <DetailPanel open={Boolean(selected)} title="Fictional record" onClose={() => setSelected(null)}>
        <label>Reason<input value={draft} onChange={event => setDraft(event.target.value)} /></label>
        <button onClick={() => setConfirm(true)}>Save fictional change</button>
        <ConfirmDialog open={confirm} title="Confirm fictional change" description="This fixture checks a failed callback." onCancel={() => setConfirm(false)} onConfirm={async () => { throw new Error('Change rejected. Your reason is retained.'); }} />
      </DetailPanel>
    </div>
  </main>;
}
createRoot(document.getElementById('root')).render(<AuthProvider><Controls /></AuthProvider>);
