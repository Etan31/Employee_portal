import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, FileText, ShieldCheck } from 'lucide-react';
import { company } from '../../data/legal/company.js';
import { createPrivacyNotice } from '../../data/legal/privacyNotice.js';
import { createTermsOfUse } from '../../data/legal/termsOfUse.js';
import { PreviewDialog } from '../PreviewUI.jsx';
import './LegalDocuments.css';

const documents = [
  { content: createPrivacyNotice(company), icon: ShieldCheck },
  { content: createTermsOfUse(company), icon: FileText },
];
const dateFormat = new Intl.DateTimeFormat('en-PH', { dateStyle: 'long', timeZone: 'UTC' });

function DocumentDialog({ content, onClose }) {
  const [expanded, setExpanded] = useState(false);
  const article = useRef(null);
  const title = expanded ? content.fullTitle : content.title;
  const sections = content.overview && !expanded ? content.overview : content.sections;

  useEffect(() => {
    article.current.focus({ preventScroll: true });
    article.current.scrollIntoView({ block: 'start' });
  }, [expanded]);

  return (
    <PreviewDialog title={title} onClose={onClose}
      className="nx-preview-dialog nx-legal-dialog" bodyClassName="nx-legal-dialog__body">
      <article key={title} ref={article} tabIndex={0} aria-label={title}>
        <div className="nx-legal-dialog__revision">
          <span>Version {content.version}</span>
          <time dateTime={content.updatedOn}>Updated {dateFormat.format(new Date(content.updatedOn))}</time>
          {content.effectiveOn && (
            <time dateTime={content.effectiveOn}>Effective {dateFormat.format(new Date(content.effectiveOn))}</time>
          )}
        </div>
        {sections.map(({ heading, text, items, link }) => (
          <section key={heading}>
            <h3>{heading}</h3>
            {text && <p>{text}</p>}
            {items?.length > 0 && <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>}
            {link && <a href={link.href} target={link.external ? '_blank' : undefined} rel="noopener noreferrer">{link.label}</a>}
          </section>
        ))}
      </article>
      {content.overview && (
        <div className="nx-legal-dialog__actions">
          <button type="button" className="nx-workspace__button" onClick={() => setExpanded(!expanded)}>
            {expanded
              ? <><ArrowLeft size={17} aria-hidden="true" /> Back to overview</>
              : <>Read full privacy notice <ArrowRight size={17} aria-hidden="true" /></>}
          </button>
        </div>
      )}
    </PreviewDialog>
  );
}

export function LegalDocuments() {
  const [selected, setSelected] = useState(null);
  return (
    <>
      <div className="nx-legal-links" role="group" aria-label="Portal documents">
        {documents.map(({ content, icon: Icon }) => (
          <button key={content.title} type="button" aria-haspopup="dialog" onClick={() => setSelected(content)}>
            <Icon size={16} aria-hidden="true" />{content.title}
          </button>
        ))}
      </div>
      {selected && createPortal(
        <DocumentDialog content={selected} onClose={() => setSelected(null)} />,
        document.body,
      )}
    </>
  );
}
