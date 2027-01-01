import { useId, useState } from 'react';
import {
  ChevronRight, CircleAlert, CircleCheck, History, Link2, Plug, Unlink2,
} from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm,
  PreviewStatus, PreviewTabs, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { adminIntegrations } from '../../data/workspace/admin.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { AdminPage } from './AdminPage.jsx';
import { useDetailSelection } from './useDetailSelection.js';
import './Integrations.css';

const integrationsRoute = ROUTES.find(({ id }) => id === 'admin/integrations');
const detailTabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'setup', label: 'Setup' },
  { id: 'history', label: 'Sync history' },
];

function ProviderIcon() {
  return <span className="admin-integrations__provider-icon">
    <Plug size={20} aria-hidden="true" />
  </span>;
}

function ConnectionStatus({ provider }) {
  return <PreviewStatus tone={provider.connected ? 'positive' : 'neutral'}>
    {provider.connected ? 'Connected' : 'Disconnected'}
  </PreviewStatus>;
}

function ProviderCatalog({ selected, panelId, isPhone, onSelect }) {
  const headingId = useId();

  return <section className="admin-panel admin-integrations__catalog" aria-labelledby={headingId}>
    <div className="admin-integrations__catalog-heading">
      <SectionHeading id={headingId} icon={Plug} title="Provider catalog" />
      <span>{adminIntegrations.length} providers</span>
    </div>
    {!adminIntegrations.length && <PreviewFeedback title="There are no integration providers to show." />}
    <ul className="admin-integrations__providers" role="list">
      {adminIntegrations.map(provider => <li key={provider.id}>
        <button type="button" className="admin-integrations__provider"
          aria-current={selected === provider || undefined}
          aria-controls={isPhone ? undefined : panelId} aria-haspopup={isPhone ? 'dialog' : undefined}
          onClick={() => onSelect(provider)}>
          <ProviderIcon />
          <span className="admin-integrations__provider-name">
            <strong>{provider.name}</strong>
            <span>{provider.category}</span>
          </span>
          <span className="admin-integrations__provider-status">
            {provider.history[0]?.status === 'Failed'
              ? <PreviewStatus tone="danger">Sync failed</PreviewStatus>
              : <ConnectionStatus provider={provider} />}
          </span>
          <ChevronRight size={16} className="admin-integrations__chevron" aria-hidden="true" />
        </button>
      </li>)}
    </ul>
  </section>;
}

function SyncEvent({ event }) {
  const failed = event.status === 'Failed';
  const Icon = failed ? CircleAlert : CircleCheck;

  return <div className="admin-integrations__sync-event">
    <span className={`admin-integrations__sync-icon${failed ? ' admin-integrations__sync-icon--failed' : ''}`}>
      <Icon size={18} aria-hidden="true" />
    </span>
    <div className="admin-integrations__sync-text">
      <div className="admin-integrations__sync-meta">
        <time dateTime={event.dateTime}>{event.time}</time>
        <PreviewStatus tone={failed ? 'danger' : 'positive'}>{event.status}</PreviewStatus>
      </div>
      <p>{event.description}</p>
    </div>
  </div>;
}

function ProviderOverview({ provider, onReview }) {
  const latest = provider.history[0];

  return <div className="admin-integrations__overview">
    <div>
      <h3>Connection scope</h3>
      <LabeledRows rows={provider.scope} />
    </div>
    <div className="admin-integrations__latest">
      <h3><History size={16} aria-hidden="true" /> Latest sync</h3>
      {latest ? <SyncEvent event={latest} /> : <p>No sync has run for this provider.</p>}
    </div>
    <button type="button" className="admin-button admin-integrations__review-button"
      aria-haspopup="dialog" onClick={onReview}>
      <Link2 size={16} aria-hidden="true" /> Review connection
    </button>
  </div>;
}

function ProviderSetup({ provider, onReview }) {
  return <div className="admin-integrations__setup">
    <div>
      <h3>Configuration</h3>
      <PreviewForm>
        <div className="admin-integrations__fields">
          {provider.fields.map(field => <PreviewField key={field.label} {...field} />)}
        </div>
      </PreviewForm>
    </div>
    <div>
      <h3>Setup steps</h3>
      <ol className="admin-integrations__steps" role="list">
        {provider.steps.map(([title, description], index) => <li key={title}>
          <span className="admin-integrations__step-number">{index + 1}</span>
          <div><strong>{title}</strong><p>{description}</p></div>
        </li>)}
      </ol>
    </div>
    <button type="button" className="admin-button admin-integrations__review-button"
      aria-haspopup="dialog" onClick={onReview}>
      <Link2 size={16} aria-hidden="true" /> Review connection
    </button>
  </div>;
}

function ProviderHistory({ provider }) {
  return <div className="admin-integrations__history">
    <h3>Recent syncs</h3>
    {provider.history.length ? <ol className="admin-integrations__timeline" role="list">
      {provider.history.map(event => <li key={event.id}>
        <SyncEvent event={event} />
      </li>)}
    </ol> : <PreviewFeedback title="No sync history">
      This provider is disconnected and has no sync history.
    </PreviewFeedback>}
  </div>;
}

function ProviderDetails({ provider, titleId }) {
  const [tab, setTab] = useState('overview');
  const [reviewOpen, setReviewOpen] = useState(false);

  return <>
    <header className="admin-integrations__provider-header">
      {titleId && <ProviderIcon />}
      <div>
        {titleId && <h2 id={titleId} aria-live="polite">{provider?.name ?? 'Provider details'}</h2>}
        {provider && <p className="admin-integrations__category">{provider.category}</p>}
      </div>
      {provider && <ConnectionStatus provider={provider} />}
    </header>
    {provider?.description && <p className="admin-integrations__description">{provider.description}</p>}
    <PreviewTabs tabs={detailTabs} selected={tab} onSelect={setTab} />
    <div className="admin-integrations__active-panel">
      {provider ? <>
        {tab === 'overview' && <ProviderOverview provider={provider} onReview={() => setReviewOpen(true)} />}
        {tab === 'setup' && <ProviderSetup provider={provider} onReview={() => setReviewOpen(true)} />}
        {tab === 'history' && <ProviderHistory provider={provider} />}
      </> : <PreviewFeedback title={{
        overview: 'No provider selected.',
        setup: 'No provider setup available.',
        history: 'No sync history to display.',
      }[tab]} />}
    </div>
    {reviewOpen && <ConnectionReview provider={provider} onClose={() => setReviewOpen(false)} />}
  </>;
}

function ConnectionReview({ provider, onClose }) {
  const command = provider.connected ? 'Disconnect' : 'Connect';
  const Icon = provider.connected ? Unlink2 : Link2;

  return <PreviewDialog title={`${command} ${provider.name}?`} variant="confirmation"
    className="nx-preview-dialog nx-preview-dialog--confirmation admin-integrations__dialog" onClose={onClose}>
    <LabeledRows rows={[
      ['Current status', <ConnectionStatus provider={provider} />],
      ...provider.scope,
    ]} />
    <p className="admin-integrations__impact">{provider.impact}</p>
    <PreviewForm>
      <PreviewAction explanation="Connection changes are unavailable in this preview.">
        <Icon size={16} aria-hidden="true" /> {command} provider
      </PreviewAction>
      <div className="admin-integrations__review-footer">
        <button type="button" className="admin-button" onClick={onClose}>Cancel</button>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

export function Integrations({ state = 'ready' }) {
  const { permissions } = useAuth();
  const { selected, sheet, isPhone, select, closeSheet } = useDetailSelection(adminIntegrations[0]);
  const panelId = useId();
  const titleId = useId();

  if (!canAccess(integrationsRoute, permissions)) return null;

  return <AdminPage title="Integrations" className="admin-integrations" state={state}
    empty="There are no integration providers to show.">
    <div className="admin-integrations__layout">
      <ProviderCatalog selected={isPhone ? sheet : selected} panelId={panelId} isPhone={isPhone} onSelect={select} />
      {(!isPhone || !adminIntegrations.length) && <section className="admin-panel admin-integrations__details" id={panelId} aria-labelledby={titleId}>
        <ProviderDetails key={selected?.id} provider={selected} titleId={titleId} />
      </section>}
    </div>
    {sheet && <PreviewDialog title={sheet.name} onClose={closeSheet}
      className="nx-preview-dialog admin-integrations__dialog">
      <ProviderDetails provider={sheet} />
    </PreviewDialog>}
  </AdminPage>;
}
