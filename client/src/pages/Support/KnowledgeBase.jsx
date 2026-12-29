import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowLeft, BookOpen, CalendarDays, ChevronDown, ChevronRight, FileText, Pencil, Search } from 'lucide-react';
import {
  PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm, PreviewOptions, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { articleCategories, supportArticles } from '../../data/sampleSupportArticles.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { SupportPage } from './SupportPage.jsx';
import './KnowledgeBase.css';

const knowledgeRoute = ROUTES.find(({ id }) => id === 'support/knowledge-base');
const editAccess = { permissions: [...knowledgeRoute.permissions, 'knowledge.manage'] };

function ArticleIndex({ selected, readerId, onOpen, noResults = false }) {
  const headingId = useId();
  const hintId = useId();

  return <section className="support-panel support-knowledge__index" aria-labelledby={headingId}>
    <div className="support-knowledge__index-heading">
      <SectionHeading id={headingId} icon={BookOpen} title="Published articles" />
      <span>{noResults ? 0 : supportArticles.length} articles</span>
    </div>
    <div className="support-knowledge__options">
      <label className="support-knowledge__search">
        <span>Search articles</span>
        <span className="support-knowledge__search-input">
          <Search size={16} aria-hidden="true" />
          <input type="search" readOnly value={noResults ? 'Office relocation' : ''} placeholder="Title or topic" aria-describedby={hintId} />
        </span>
      </label>
      <PreviewOptions label="Category" options={articleCategories} overlay />
    </div>
    <p className="support-knowledge__hint" id={hintId}>Search and category filtering are unavailable in this preview.</p>
    {noResults ? <PreviewFeedback kind="no-results" title="No articles match this search." /> :
    <ul className="support-knowledge__articles" role="list">
      {supportArticles.map(article => <li key={article.id}>
        <button type="button" className="support-button support-knowledge__open" aria-controls={readerId}
          aria-current={article === selected || undefined} onClick={event => onOpen(article, event.currentTarget)}>
          <span className="support-knowledge__file"><FileText size={17} aria-hidden="true" /></span>
          <span className="support-knowledge__article-label">
            <strong>{article.title}</strong>
            <span>{article.category} <span aria-hidden="true">·</span> {article.topic}</span>
          </span>
          <ChevronRight className="support-knowledge__arrow" size={16} aria-hidden="true" />
        </button>
      </li>)}
    </ul>}
  </section>;
}

function ArticleReader({ article, id, titleRef, canEdit, onEdit, onBack }) {
  const titleId = useId();

  return <article className="support-panel support-knowledge__reader" id={id} aria-labelledby={titleId}>
    <button type="button" className="support-button support-knowledge__back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> Back to articles
    </button>
    <header className="support-knowledge__article-header">
      <div className="support-knowledge__publication">
        <span className="support-knowledge__topic">{article.category} <span aria-hidden="true">·</span> {article.topic}</span>
        <PreviewStatus tone="positive">Published</PreviewStatus>
      </div>
      <h2 ref={titleRef} tabIndex={-1} id={titleId}>{article.title}</h2>
      <div className="support-knowledge__article-meta">
        <span><CalendarDays size={16} aria-hidden="true" /> Updated <time dateTime={article.updated}>{article.updatedLabel}</time></span>
        {canEdit && <button type="button" className="support-button" aria-haspopup="dialog" onClick={onEdit}>
          <Pencil size={16} aria-hidden="true" /> Edit article preview
        </button>}
      </div>
    </header>
    <p className="support-knowledge__summary">{article.summary}</p>
    <div key={article.id} className="support-knowledge__sections">
      {article.sections.map((section, index) => <details key={section.title} open={index === 0}>
        <summary>
          <h3>{section.title}<ChevronDown size={16} aria-hidden="true" /></h3>
        </summary>
        <div className="support-knowledge__section-content">
          {section.text && <p>{section.text}</p>}
          {section.steps && <ol>{section.steps.map(step => <li key={step}>{step}</li>)}</ol>}
        </div>
      </details>)}
    </div>
  </article>;
}

function ArticleEditor({ article, onClose }) {
  const body = article.sections.map(({ title, text, steps }) => {
    const content = steps ? steps.map((step, index) => `${index + 1}. ${step}`).join('\n') : text;
    return `${title}\n${content}`;
  }).join('\n\n');

  return <PreviewDialog title="Edit article preview" variant="form" onClose={onClose}>
    <span className="support-sample">Sample data</span>
    <PreviewForm>
      <PreviewField label="Title" value={article.title} />
      <div className="support-knowledge__editor-fields">
        <PreviewField label="Category" value={article.category} />
        <PreviewField label="Topic" value={article.topic} />
      </div>
      <label className="nx-preview-field support-knowledge__editor-body">
        <span>Article body</span>
        <textarea readOnly rows={9} value={`${article.summary}\n\n${body}`} />
      </label>
      <PreviewAction explanation="Saving and publishing are unavailable in this preview.">Save changes</PreviewAction>
      <button type="button" className="support-button" onClick={onClose}>Cancel</button>
    </PreviewForm>
  </PreviewDialog>;
}

export function KnowledgeBase({ state = 'ready' }) {
  const { permissions } = useAuth();
  const readerId = useId();
  const titleRef = useRef(null);
  const openerRef = useRef(null);
  const [article, setArticle] = useState(supportArticles[0]);
  const [reading, setReading] = useState(false);
  const [editing, setEditing] = useState(false);

  if (!canAccess(knowledgeRoute, permissions)) return null;

  const canEdit = canAccess(editAccess, permissions);
  const noResults = state === 'no-results';
  const pageState = state === 'ready' && !article ? 'empty' : state;

  function openArticle(nextArticle, opener) {
    openerRef.current = opener;
    flushSync(() => {
      setArticle(nextArticle);
      setReading(true);
    });
    titleRef.current?.focus();
  }

  function showIndex() {
    flushSync(() => setReading(false));
    openerRef.current?.focus();
  }

  return <SupportPage title="Knowledge Base" state={noResults ? 'ready' : pageState} empty="There are no published articles to show."
    className="support-knowledge">
    {noResults ? <ArticleIndex noResults /> : article && <div className="support-knowledge__layout" data-reading={reading}>
      <ArticleIndex selected={article} readerId={readerId} onOpen={openArticle} />
      <ArticleReader article={article} id={readerId} titleRef={titleRef} canEdit={canEdit}
        onEdit={() => setEditing(true)} onBack={showIndex} />
      {canEdit && editing && <ArticleEditor article={article} onClose={() => setEditing(false)} />}
    </div>}
  </SupportPage>;
}
