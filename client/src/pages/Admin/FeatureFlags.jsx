import { useId, useState } from 'react';
import { ArrowRight, ChevronRight, Flag, History } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewForm, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { sampleAdminFlagGroups } from '../../data/sampleAdminFlags.js';
import { AdminPage } from './AdminPage.jsx';
import './FeatureFlags.css';

function FlagStatus({ enabled }) {
  return <PreviewStatus tone={enabled ? 'positive' : 'neutral'}>{enabled ? 'On' : 'Off'}</PreviewStatus>;
}

function FlagRow({ flag, switchHint, onDetails, onReview }) {
  const latest = flag.history[0];

  return <li className="admin-flags__row">
    <div className="admin-flags__feature">
      <h4>{flag.name}</h4>
      <p>{flag.description}</p>
      <button type="button" className="admin-button" aria-haspopup="dialog"
        aria-label={`Details for ${flag.name}`} onClick={onDetails}>
        Details <ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
    <div className="admin-flags__recorded">
      <span className="admin-flags__label">Recorded state</span>
      <div className="admin-flags__state">
        <span className="admin-flags__switch">
          <input type="checkbox" role="switch" checked={flag.enabled} disabled
            aria-label={`Recorded state for ${flag.name}`} aria-describedby={switchHint} />
          <span aria-hidden="true" />
        </span>
        <FlagStatus enabled={flag.enabled} />
      </div>
    </div>
    <div className="admin-flags__audience">
      <span className="admin-flags__label">Recorded audience</span>
      <strong>{flag.audience}</strong>
      <p>Last change <time dateTime={latest.date}>{latest.dateLabel}</time></p>
    </div>
    <div className="admin-flags__proposal" data-proposed={Boolean(flag.proposal)}>
      <span className="admin-flags__label">Proposed change</span>
      {flag.proposal ? <>
        <strong>{flag.proposal.title}</strong>
        <time dateTime={flag.proposal.date}>{flag.proposal.dateLabel}</time>
        <button type="button" className="admin-button" aria-haspopup="dialog"
          aria-label={`Review rollout for ${flag.name}`} onClick={onReview}>
          Review <ArrowRight size={16} aria-hidden="true" />
        </button>
      </> : <p>No proposal</p>}
    </div>
  </li>;
}

function FlagDetails({ flag, onClose }) {
  return <PreviewDialog title={flag.name} onClose={onClose} variant="drawer"
    className="nx-preview-dialog nx-preview-dialog--drawer admin-flags__dialog">
    <span className="admin-sample">Sample data</span>
    <p className="admin-flags__intro">{flag.description}</p>
    <LabeledRows rows={[
      ['Flag key', <code>{flag.id}</code>],
      ['Recorded state', <FlagStatus enabled={flag.enabled} />],
      ['Recorded audience', flag.audience],
    ]} />
    <p className="admin-flags__scope">{flag.scope}</p>
    <h3 className="admin-flags__history-heading"><History size={18} aria-hidden="true" /> Rollout history</h3>
    <ol className="admin-flags__history" role="list">
      {flag.history.map(event => <li key={event.date}>
        <strong>{event.title}</strong>
        <time dateTime={event.date}>{event.dateLabel} · {event.time}</time>
        <p>{event.detail}</p>
      </li>)}
    </ol>
  </PreviewDialog>;
}

function RolloutReview({ flag, onClose }) {
  const { proposal } = flag;

  return <PreviewDialog title={`Review rollout for ${flag.name}`} onClose={onClose} variant="confirmation"
    className="nx-preview-dialog nx-preview-dialog--confirmation admin-flags__dialog admin-flags__review">
    <span className="admin-sample">Sample data</span>
    <p className="admin-flags__intro"><strong>{proposal.title}</strong></p>
    <p className="admin-flags__date">Proposed date <time dateTime={proposal.date}>{proposal.dateLabel}</time></p>
    <dl className="admin-flags__comparison">
      <div>
        <dt>Recorded rollout</dt>
        <dd><FlagStatus enabled={flag.enabled} /><span>{flag.audience}</span></dd>
      </div>
      <div>
        <dt>Proposed rollout</dt>
        <dd><FlagStatus enabled={proposal.enabled} /><span>{proposal.audience}</span></dd>
      </div>
    </dl>
    <h3>Expected impact</h3>
    <p className="admin-flags__impact">{proposal.impact}</p>
    <PreviewForm>
      <div className="admin-flags__confirmation-actions">
        <button type="button" className="admin-button" onClick={onClose}>Cancel</button>
        <PreviewAction explanation="Applying a rollout is unavailable in this preview.">Apply rollout</PreviewAction>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

// The protected route requires admin.workspace and feature_flag.manage for the catalog and all openers.
export function FeatureFlags({ state = 'ready' }) {
  const heading = useId();
  const switchHint = useId();
  const [dialog, setDialog] = useState(null);
  const onClose = () => setDialog(null);

  return <AdminPage title="Feature Flags" className="admin-flags" state={state} empty="No feature flags in this catalog.">
    <section className="admin-panel admin-flags__catalog" aria-labelledby={heading}>
      <div className="admin-flags__catalog-header">
        <SectionHeading icon={Flag} title="Flag catalog" id={heading} />
        <p id={switchHint}>Recorded states are read-only in this preview.</p>
      </div>
      {sampleAdminFlagGroups.map(group => <section key={group.id} aria-labelledby={`${heading}-${group.id}`}>
        <h3 className="admin-flags__group" id={`${heading}-${group.id}`}>{group.title}</h3>
        <ul className="admin-flags__list" role="list">
          {group.flags.map(flag => <FlagRow key={flag.id} flag={flag} switchHint={switchHint}
            onDetails={() => setDialog({ kind: 'detail', flag })}
            onReview={() => setDialog({ kind: 'review', flag })} />)}
        </ul>
      </section>)}
    </section>
    {dialog?.kind === 'detail' && <FlagDetails flag={dialog.flag} onClose={onClose} />}
    {dialog?.kind === 'review' && <RolloutReview flag={dialog.flag} onClose={onClose} />}
  </AdminPage>;
}
