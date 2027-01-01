import { useId, useState } from 'react';
import { ArrowRight, BookOpen, FileText, UsersRound } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewForm, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { hrPolicyVersions } from '../../data/workspace/hr.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { HRPage } from './HRPage.jsx';
import './PolicyAdministration.css';

const policyRoute = ROUTES.find(({ id }) => id === 'hr/policies');

const publicationPreviews = {
  Draft: {
    action: 'Publish policy',
    title: 'Review publication',
    description: 'Publishing this version would make it visible to its audience in the employee policy library.',
    explanation: 'Publishing policies is unavailable in this preview.',
  },
  Published: {
    action: 'Archive policy',
    title: 'Review archival',
    description: 'Archiving this version would remove it from the employee policy library.',
    explanation: 'Archiving policies is unavailable in this preview.',
  },
};

function EffectiveDate({ policy }) {
  return <time dateTime={policy.effective}>{policy.effectiveLabel}</time>;
}

function PolicyStatus({ status }) {
  return <PreviewStatus tone={status === 'Published' ? 'positive' : 'warning'}>{status}</PreviewStatus>;
}

function PolicyVersions({ onOpen }) {
  const heading = useId();

  return <section className="hr-panel" aria-labelledby={heading}>
    <SectionHeading id={heading} title="Policy versions" icon={BookOpen} />
    {!hrPolicyVersions.length && <PreviewFeedback title="No policy versions to display." />}
    <ul className="hr-policy-admin__list" role="list">
      {hrPolicyVersions.map(policy => (
        <li key={policy.id} className="hr-policy-admin__version">
          <div className="hr-policy-admin__record">
            <span className="hr-policy-admin__file"><FileText size={18} aria-hidden="true" /></span>
            <div>
              <h3>{policy.title} <span className="hr-policy-admin__version-label">{policy.version}</span></h3>
              <p>{policy.status === 'Draft' ? 'Proposed effective' : 'Effective'} <EffectiveDate policy={policy} /></p>
            </div>
          </div>
          <PolicyStatus status={policy.status} />
          <button type="button" className="hr-button hr-policy-admin__open" aria-haspopup="dialog"
            aria-label={`View details for ${policy.title} ${policy.version}`} onClick={() => onOpen(policy)}>
            View details <ArrowRight size={16} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  </section>;
}

function AcknowledgmentSummary() {
  const heading = useId();

  return <section className="hr-panel" aria-labelledby={heading}>
    <SectionHeading id={heading} title="Audience and acknowledgments" icon={UsersRound} />
    {hrPolicyVersions.length ? <p className="hr-policy-admin__scope">Eligible totals reflect each policy’s audience at publication.</p> :
      <PreviewFeedback title="No acknowledgments to display." />}
    <ul className="hr-policy-admin__list" role="list">
      {hrPolicyVersions.map(policy => (
        <li key={policy.id} className="hr-policy-admin__audience">
          <div>
            <h3>{policy.title} <span className="hr-policy-admin__version-label">{policy.version}</span></h3>
            <p>{policy.status === 'Draft' ? 'Proposed audience' : 'Audience'} · {policy.audience}</p>
          </div>
          <dl className="hr-policy-admin__counts">
            <div><dt>Acknowledged</dt><dd>{policy.acknowledged ?? 'Unavailable'}</dd></div>
            <div><dt>Eligible</dt><dd>{policy.total ?? 'Unavailable'}</dd></div>
          </dl>
        </li>
      ))}
    </ul>
  </section>;
}

function PublicationConfirmation({ policy, preview, onClose }) {
  return <PreviewDialog title={preview.title} onClose={onClose} variant="confirmation">
    <p>{preview.description}</p>
    <LabeledRows rows={[
      ['Policy', policy.title],
      ['Version', policy.version],
      ['Audience', policy.audience],
      ['Status', <PolicyStatus status={policy.status} />],
    ]} />
    <PreviewForm>
      <PreviewAction explanation={preview.explanation}>{preview.action}</PreviewAction>
      <button className="hr-button" type="button" onClick={onClose}>Cancel</button>
    </PreviewForm>
  </PreviewDialog>;
}

function PolicyDetail({ policy, onClose }) {
  const [reviewing, setReviewing] = useState(false);
  const draft = policy.status === 'Draft';
  const preview = publicationPreviews[policy.status];

  return <>
    <PreviewDialog title={`${policy.title} ${policy.version}`} onClose={onClose} variant="drawer">
      <p>{policy.summary}</p>
      <LabeledRows rows={[
        ['Status', <PolicyStatus status={policy.status} />],
        ['Owner', policy.owner],
        [draft ? 'Proposed effective date' : 'Effective date', <EffectiveDate policy={policy} />],
        [draft ? 'Proposed audience' : 'Audience', policy.audience],
        ['Acknowledged', policy.acknowledged],
        ['Eligible', policy.total],
      ]} />
      <div className="hr-policy-admin__article">
        {policy.sections.map(section => <section key={section.heading}>
          <h3>{section.heading}</h3>
          <p>{section.text}</p>
        </section>)}
      </div>
      <button className="hr-button" type="button" aria-haspopup="dialog" onClick={() => setReviewing(true)}>
        {preview.title}
      </button>
    </PreviewDialog>
    {reviewing && <PublicationConfirmation policy={policy} preview={preview} onClose={() => setReviewing(false)} />}
  </>;
}

export function PolicyAdministration({ state = 'ready' }) {
  const { permissions } = useAuth();
  const [selected, setSelected] = useState(null);

  if (!canAccess(policyRoute, permissions)) return null;

  return <HRPage title="Policies & Acknowledgments" state={state} empty="No policy versions to display."
    className="hr-policy-admin">
    <PolicyVersions onOpen={setSelected} />
    <AcknowledgmentSummary />
    {selected && <PolicyDetail policy={selected} onClose={() => setSelected(null)} />}
  </HRPage>;
}
