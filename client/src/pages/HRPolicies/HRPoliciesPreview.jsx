import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown, FileText } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewField,
  PreviewForm, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { POLICY_PREVIEW_CATEGORIES, PUBLISHED_POLICY_EXAMPLES } from '../../data/policies.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import './HRPoliciesPreview.css';

const policyRoute = ROUTES.find(item => item.id === 'hr-policies');

const libraryFeedback = {
  empty: { title: 'No published policies', description: 'Published policies would appear here.' },
  'no-results': { title: 'No matching policies', description: 'The sample search has no matching policy titles.' },
  skeleton: { title: 'Loading policies' },
  error: { title: 'Policies could not be displayed', description: 'The policy library is unavailable in this view.' },
  unavailable: { title: 'Policy library unavailable', description: 'There are no policy examples to display in this view.' },
};

const acknowledgmentTone = { Pending: 'warning', Acknowledged: 'positive' };

function AcknowledgmentStatus({ status }) {
  return <PreviewStatus tone={acknowledgmentTone[status]}>{status ?? 'Unavailable'}</PreviewStatus>;
}

function EffectiveDate({ policy }) {
  return policy.effective && policy.effectiveLabel
    ? <time dateTime={policy.effective}>{policy.effectiveLabel}</time>
    : 'Unavailable';
}

function PolicyCategoryDropdown({ hintId }) {
  const id = useId();
  const container = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function dismissOutside(event) {
      if (!container.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
    };
  }, [open]);

  function handleEscape(event) {
    if (event.key !== 'Escape' || !open) return;
    event.stopPropagation();
    setOpen(false);
  }

  return (
    <div className="policy-preview__category" ref={container}>
      <span id={`${id}-label`}>Category</span>
      <button
        className="policy-preview__category-trigger"
        type="button"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={hintId}
        aria-expanded={open}
        aria-controls={`${id}-options`}
        onClick={() => setOpen(previous => !previous)}
        onKeyDown={handleEscape}
      >
        <span id={`${id}-value`}>All categories</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <ul className="policy-preview__category-options" id={`${id}-options`} aria-labelledby={`${id}-label`} hidden={!open}>
        {POLICY_PREVIEW_CATEGORIES.map(category => (
          <li key={category}><button type="button" disabled>{category}</button></li>
        ))}
      </ul>
    </div>
  );
}

function PolicyToolbar({ noResults }) {
  const hintId = useId();

  return (
    <div className="policy-preview__toolbar">
      <PreviewForm>
        <div className="policy-preview__controls">
          <PreviewField label="Search policies" value={noResults ? 'Visitor parking' : 'Code of Conduct'} />
          <PolicyCategoryDropdown hintId={hintId} />
        </div>
        <p className="policy-preview__hint" id={hintId}>Search and category selections are unavailable in this preview.</p>
      </PreviewForm>
    </div>
  );
}

function PolicyRow({ policy, onOpen }) {
  return (
    <li className="policy-preview__row">
      <div className="policy-preview__identity">
        <span className="policy-preview__file-icon"><FileText size={20} aria-hidden="true" /></span>
        <div>
          <h3>{policy.title}</h3>
          <p>{policy.summary ?? 'Summary unavailable.'}</p>
        </div>
      </div>
      <dl className="policy-preview__metadata">
        <div><dt>Owner</dt><dd>{policy.owner ?? 'Unavailable'}</dd></div>
        <div><dt>Version</dt><dd>{policy.version ?? 'Unavailable'}</dd></div>
        <div><dt>Effective</dt><dd><EffectiveDate policy={policy} /></dd></div>
        <div><dt>Acknowledgment</dt><dd><AcknowledgmentStatus status={policy.acknowledgment} /></dd></div>
      </dl>
      <button className="policy-preview__button" type="button" aria-label={`Read policy ${policy.title}`} aria-haspopup="dialog" onClick={() => onOpen(policy)}>
        Read policy <ArrowRight size={16} aria-hidden="true" />
      </button>
    </li>
  );
}

function PolicyLibrary({ state, onOpen }) {
  const titleId = useId();
  const feedback = libraryFeedback[state];

  return (
    <section className="policy-preview__library" aria-labelledby={titleId}>
      <SectionHeading icon={BookOpen} title="Published policies" id={titleId} />
      {feedback ? (
        <div className="policy-preview__feedback">
          <PreviewFeedback kind={state} title={feedback.title}>{feedback.description}</PreviewFeedback>
          {state === 'skeleton' && <div className="policy-preview__skeleton" aria-hidden="true"><span /><span /></div>}
        </div>
      ) : (
        <ul>{PUBLISHED_POLICY_EXAMPLES.map(policy => <PolicyRow key={policy.id} policy={policy} onOpen={onOpen} />)}</ul>
      )}
    </section>
  );
}

function AcknowledgmentDialog({ policy, onClose }) {
  return (
    <PreviewDialog title="Review acknowledgment" onClose={onClose} className="nx-preview-dialog nx-preview-dialog--confirmation policy-preview__dialog">
      <PreviewStatus>Sample data</PreviewStatus>
      <p className="policy-preview__ack-description">Acknowledging a policy records that you’ve read this version.</p>
      <LabeledRows rows={[
        ['Policy', policy.title],
        ['Version', policy.version],
        ['Effective', <EffectiveDate policy={policy} />],
        ['Acknowledgment', <AcknowledgmentStatus status={policy.acknowledgment} />],
      ]} />
      <PreviewForm>
        <PreviewAction explanation="Acknowledging policies is unavailable in this preview.">Acknowledge policy</PreviewAction>
        <button type="button" className="policy-preview__button" onClick={onClose}>Cancel</button>
      </PreviewForm>
    </PreviewDialog>
  );
}

function PolicyArticle({ policy, onClose }) {
  const [reviewingAcknowledgment, setReviewingAcknowledgment] = useState(false);

  return (
    <>
      <PreviewDialog title={policy.title} onClose={onClose} className="nx-preview-dialog nx-preview-dialog--drawer policy-preview__dialog policy-preview__reader">
        <div className="policy-preview__article-labels">
          <span>{policy.category ?? 'Category unavailable'}</span>
          <PreviewStatus>Sample data</PreviewStatus>
        </div>
        <p className="policy-preview__article-intro">{policy.summary ?? 'Summary unavailable.'}</p>
        <LabeledRows rows={[
          ['Owner', policy.owner],
          ['Version', policy.version],
          ['Effective', <EffectiveDate policy={policy} />],
          ['Audience', policy.audience],
          ['Acknowledgment', <AcknowledgmentStatus status={policy.acknowledgment} />],
        ]} />
        {policy.sections?.length ? (
          <div className="policy-preview__article-sections">
            {policy.sections.map(section => (
              <section key={section.heading}>
                <h3>{section.heading}</h3>
                <p>{section.text}</p>
              </section>
            ))}
          </div>
        ) : <PreviewFeedback kind="unavailable" title="Policy text unavailable" />}
        {policy.acknowledgment === 'Pending' && (
          <button className="policy-preview__button" type="button" aria-haspopup="dialog" onClick={() => setReviewingAcknowledgment(true)}>
            Review acknowledgment <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </PreviewDialog>
      {reviewingAcknowledgment && <AcknowledgmentDialog policy={policy} onClose={() => setReviewingAcknowledgment(false)} />}
    </>
  );
}

// Review states are rendered in isolation. The route always uses the populated view.
export function HRPoliciesPreviewView({ state = 'populated' }) {
  const [policy, setPolicy] = useState(null);

  return (
    <div className="policy-preview">
      <header className="policy-preview__header">
        <h1>HR Policies</h1>
        <div>
          <p>Read published policies and review acknowledgment status.</p>
          <PreviewStatus>Sample data</PreviewStatus>
        </div>
      </header>
      <PolicyToolbar noResults={state === 'no-results'} />
      <PolicyLibrary state={state} onOpen={setPolicy} />
      {policy && <PolicyArticle policy={policy} onClose={() => setPolicy(null)} />}
    </div>
  );
}

export default function HRPoliciesPreview() {
  const { permissions } = useAuth();
  return canAccess(policyRoute, permissions) ? <HRPoliciesPreviewView /> : null;
}
