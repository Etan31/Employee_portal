import { useId, useState } from 'react';
import {
  BriefcaseBusiness, CalendarDays, ContactRound, FileText, FolderOpen, HeartPulse, Info,
  MapPin, PencilLine, UserRound,
} from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm, PreviewStatus,
} from '../../components/PreviewUI.jsx';
import { sampleMyProfile } from '../../data/samplePeople.js';
import { sampleProfileDetails } from '../../data/sampleProfile.js';
import './Profile.css';

const profileTabs = [
  { id: 'work-personal', label: 'Work & personal', icon: UserRound },
  { id: 'emergency', label: 'Emergency contacts', icon: HeartPulse },
  { id: 'documents', label: 'Documents', icon: FolderOpen },
];

function ProfileDialog({ view, person, personal, onClose }) {
  const editing = view === 'edit';
  return <PreviewDialog title={editing ? 'Edit personal information preview' : 'Work contact preview'} onClose={onClose}
    className="nx-preview-dialog mprofile-dialog">
    <p className="mprofile-sample">Sample data</p>
    <p className="mprofile-dialog-intro">Fictional details for {person.name}. These are separate from your signed-in account.</p>
    {editing ? <PreviewForm>
      <p className="mprofile-note">All fields are read-only. Contact HR through your usual internal channel to request an update.</p>
      <div className="mprofile-fields">
        <PreviewField label="Preferred name" value={personal.preferredName} />
        <PreviewField label="Personal email" value={personal.email} hint="Example address only." />
        <PreviewField label="Mobile phone" value={personal.phone} hint="Fictional phone number." />
        <PreviewField label="Pronouns" value={personal.pronouns} />
        <PreviewField label="Date of birth" value={personal.birthDate} />
        <PreviewField label="Home address" value={personal.address} />
      </div>
      <PreviewAction explanation="Saving is unavailable in this preview. No profile changes can be submitted.">Save changes</PreviewAction>
    </PreviewForm> : <LabeledRows rows={[
      ['Name', person.name], ['Work email', person.email], ['Team', person.team],
      ['Department', person.department], ['Reporting manager', person.managerName ?? 'Manager not assigned'],
    ]} />}
    <button type="button" className="mprofile-button mprofile-button--secondary mprofile-dialog-done" onClick={onClose}>Close preview</button>
  </PreviewDialog>;
}

function DocumentDialog({ document, person, onClose }) {
  return <PreviewDialog title={document.title} onClose={onClose} className="nx-preview-dialog mprofile-dialog">
    <p className="mprofile-sample">Sample data</p>
    <p className="mprofile-dialog-intro">{document.description} No personal document or file is loaded.</p>
    <LabeledRows rows={[
      ['Example employee', person.name], ['Category', document.category], ['Version', document.version],
      ['Issued on', <time dateTime={document.date}>{document.dateLabel}</time>],
    ]} />
    <PreviewAction explanation="Downloading is unavailable in this preview. This example has no attached file.">Download document</PreviewAction>
    <button type="button" className="mprofile-button mprofile-button--secondary mprofile-dialog-done" onClick={onClose}>Close preview</button>
  </PreviewDialog>;
}

function WorkProfileFeedback({ state }) {
  const messages = {
    empty: ['No sample work profile', 'A work profile would appear here. Contact HR if your employment details are missing.'],
    error: ['Work profile could not be displayed', 'Employment details are unavailable in this example. Contact HR for help.'],
    unavailable: ['Work profile unavailable', 'Employment information is not available in this example. Your signed-in account is shown above.'],
    skeleton: ['Loading work profile', 'Employment and work contact details would appear here.'],
  };
  const [title, description] = messages[state];
  return <PreviewFeedback kind={state} title={title}>{description}</PreviewFeedback>;
}

function WorkPersonalPanel({ person, personal, onOpenContact }) {
  return <div className="mprofile-grid">
    <div className="mprofile-side">
      <section className="mprofile-panel" aria-labelledby="mprofile-employment-title">
        <h3 id="mprofile-employment-title"><BriefcaseBusiness size={19} aria-hidden="true" />Employment details</h3>
        <LabeledRows rows={[
          ['Staff number', person.employeeNumber], ['Job title', person.title],
          ['Department', person.department], ['Team', person.team],
          ['Reporting manager', person.managerName ?? 'Manager not assigned'], ['Start date', person.startDateLabel],
        ]} />
        {!person.managerName && <p className="mprofile-note">Contact HR to confirm your reporting manager.</p>}
      </section>
      <section className="mprofile-panel" aria-labelledby="mprofile-personal-title">
        <h3 id="mprofile-personal-title"><UserRound size={19} aria-hidden="true" />Personal details</h3>
        {personal ? <>
          <p className="mprofile-note">Fictional personal information for this sample profile.</p>
          <LabeledRows rows={[
            ['Preferred name', personal.preferredName], ['Pronouns', personal.pronouns],
            ['Personal email', personal.email], ['Mobile phone', personal.phone],
            ['Date of birth', personal.birthDate], ['Home address', personal.address],
          ]} />
        </> : <PreviewFeedback kind="unavailable" title="Personal details unavailable">No personal information is included for this example.</PreviewFeedback>}
      </section>
    </div>
    <div className="mprofile-side">
      <section className="mprofile-panel" aria-labelledby="mprofile-contact-title">
        <h3 id="mprofile-contact-title"><ContactRound size={19} aria-hidden="true" />Work contact</h3>
        <LabeledRows rows={[
          ['Work email', person.email], ['Work location', person.location],
        ]} />
        <button type="button" className="mprofile-button mprofile-button--secondary" aria-haspopup="dialog" onClick={onOpenContact}>
          View contact preview
        </button>
      </section>
      <section className="mprofile-guidance" aria-labelledby="mprofile-updates-title">
        <h3 id="mprofile-updates-title"><Info size={19} aria-hidden="true" />Need to update a detail?</h3>
        <p>Contact HR through your usual internal channel for changes to your name, contact details or employment information.</p>
        <p className="mprofile-help">The personal information form is a read-only preview. Changes cannot be submitted.</p>
      </section>
    </div>
  </div>;
}

function EmergencyPanel({ contacts }) {
  return <div className="mprofile-tab-content">
    <header className="mprofile-section-heading"><h3>Emergency contacts</h3><p>Fictional contacts for this sample profile. No calls or messages can be sent.</p></header>
    {contacts.length ? <ul className="mprofile-contact-grid">{contacts.map(contact => <li className="mprofile-panel" key={contact.id}>
      <div className="mprofile-contact-heading"><h4>{contact.name}</h4><PreviewStatus>{contact.priority}</PreviewStatus></div>
      <LabeledRows rows={[
        ['Relationship', contact.relationship], ['Phone', contact.phone], ['Email', contact.email],
      ]} />
    </li>)}</ul> : <PreviewFeedback title="No emergency contacts">No emergency contacts are included in this example.</PreviewFeedback>}
    <p className="mprofile-note"><Info size={16} aria-hidden="true" />Contact HR through your usual internal channel to update an emergency contact.</p>
  </div>;
}

function DocumentsPanel({ documents, onOpen }) {
  return <div className="mprofile-tab-content">
    <header className="mprofile-section-heading"><h3>Documents</h3><p>Example employment and HR document records. No personal files are loaded.</p></header>
    {documents.length ? <ul className="mprofile-documents">{documents.map(document => <li key={document.id}>
      <span className="mprofile-document-icon"><FileText size={21} aria-hidden="true" /></span>
      <div className="mprofile-document-copy"><h4>{document.title}</h4><p>{document.version}<span aria-hidden="true"> · </span><time dateTime={document.date}>{document.dateLabel}</time></p></div>
      <button type="button" className="mprofile-button mprofile-button--secondary" aria-label={`View details for ${document.title}`} aria-haspopup="dialog" onClick={() => onOpen(document)}>View details</button>
    </li>)}</ul> : <PreviewFeedback title="No documents">No document records are included in this example.</PreviewFeedback>}
    <p className="mprofile-note">Uploading and downloading are unavailable in this preview.</p>
  </div>;
}

// Follow the container layout, including changes to the user's default font size.
function observeTabLayout(list) {
  const observer = new ResizeObserver(() => {
    const [first, second] = list.children;
    list.setAttribute('aria-orientation', first.offsetTop === second.offsetTop ? 'horizontal' : 'vertical');
  });
  observer.observe(list);
  return () => observer.disconnect();
}

// Exceptional states are for isolated review renders, never runtime state switches.
// The real route supplies account context only from Auth and gates the entire view.
export function ProfilePreview({ account, person = sampleMyProfile, details = sampleProfileDetails[person.id], state = 'populated' }) {
  const [view, setView] = useState(null);
  const [selectedTab, setSelectedTab] = useState('work-personal');
  const tabsId = useId();
  const personal = details?.personal;
  const contacts = details?.emergencyContacts ?? [];
  const documents = details?.documents ?? [];

  function tabKeys(event, index) {
    const vertical = event.currentTarget.parentElement.getAttribute('aria-orientation') === 'vertical';
    let next;
    if (event.key === 'ArrowRight' || (vertical && event.key === 'ArrowDown')) next = (index + 1) % profileTabs.length;
    if (event.key === 'ArrowLeft' || (vertical && event.key === 'ArrowUp')) next = (index + profileTabs.length - 1) % profileTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = profileTabs.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    setSelectedTab(profileTabs[next].id);
    event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next].focus();
  }

  return <div className="mprofile-page">
    <header className="mprofile-page-heading">
      <h1>My profile</h1>
      <p>Explore work and personal details, emergency contacts, and HR documents.</p>
    </header>

    <section className="mprofile-account" aria-labelledby="mprofile-account-name">
      <span className="mprofile-account-icon"><UserRound size={24} aria-hidden="true" /></span>
      <div className="mprofile-account-copy">
        <p className="mprofile-eyebrow">Signed-in account</p>
        <h2 id="mprofile-account-name">{account.name || account.email || 'Signed-in user'}</h2>
        <dl><div><dt>Sign-in email</dt><dd>{account.email || 'Email unavailable'}</dd></div></dl>
      </div>
      <p className="mprofile-account-note">This is the account you used to sign in.</p>
    </section>

    <section className="mprofile-work" aria-labelledby="mprofile-work-title">
      <header className="mprofile-work-heading">
        <div><h2 id="mprofile-work-title">Fictional work profile</h2><p>Illustrative profile details, separate from your account.</p></div>
        <span className="mprofile-sample">Sample data</span>
      </header>
      {state !== 'populated' ? <WorkProfileFeedback state={state} /> : <>
        <div className="mprofile-subject">
          <span className="mprofile-subject-avatar"><UserRound size={24} aria-hidden="true" /></span>
          <div className="mprofile-subject-copy">
            <div className="mprofile-subject-name"><p className="mprofile-person">{person.name}</p><PreviewStatus tone="positive">{person.employmentStatus}</PreviewStatus></div>
            <p className="mprofile-subject-description">{person.title} · {person.department}</p>
            <ul className="mprofile-subject-meta">
              <li><BriefcaseBusiness size={14} aria-hidden="true" />{person.employeeNumber}</li>
              <li><MapPin size={14} aria-hidden="true" />{person.location}</li>
              <li><CalendarDays size={14} aria-hidden="true" />Started <time dateTime={person.startDate}>{person.startDateLabel}</time></li>
            </ul>
          </div>
          {personal && <div className="mprofile-subject-action">
            <button type="button" className="mprofile-button mprofile-button--secondary" aria-haspopup="dialog" onClick={() => setView({ kind: 'edit' })}><PencilLine size={16} aria-hidden="true" />Edit personal info</button>
            <p>Read-only preview</p>
          </div>}
        </div>
        <div ref={observeTabLayout} className="mprofile-tabs" role="tablist" aria-label="Profile sections">{profileTabs.map((tab, index) => {
          const Icon = tab.icon;
          const count = tab.id === 'emergency' ? contacts.length : tab.id === 'documents' ? documents.length : null;
          return <button key={tab.id} type="button" role="tab" id={`${tabsId}-tab-${tab.id}`} aria-controls={`${tabsId}-panel-${tab.id}`}
            aria-selected={selectedTab === tab.id} tabIndex={selectedTab === tab.id ? 0 : -1}
            onClick={() => setSelectedTab(tab.id)} onKeyDown={event => tabKeys(event, index)}>
            <Icon size={16} aria-hidden="true" /><span className="mprofile-tab-label">{tab.label}</span>
            {count !== null && <span className="mprofile-tab-count" aria-hidden="true">{count}</span>}
          </button>;
        })}</div>
        {profileTabs.map(tab => <div key={tab.id} role="tabpanel" id={`${tabsId}-panel-${tab.id}`} aria-labelledby={`${tabsId}-tab-${tab.id}`} hidden={selectedTab !== tab.id} tabIndex={0}>
          {selectedTab === tab.id && (tab.id === 'work-personal'
            ? <WorkPersonalPanel person={person} personal={personal} onOpenContact={() => setView({ kind: 'contact' })} />
            : tab.id === 'emergency' ? <EmergencyPanel contacts={contacts} />
              : <DocumentsPanel documents={documents} onOpen={document => setView({ kind: 'document', document })} />)}
        </div>)}
      </>}
    </section>
    {state === 'populated' && view?.kind === 'document' && <DocumentDialog document={view.document} person={person} onClose={() => setView(null)} />}
    {state === 'populated' && (view?.kind === 'contact' || (view?.kind === 'edit' && personal)) && <ProfileDialog view={view.kind} person={person} personal={personal} onClose={() => setView(null)} />}
  </div>;
}
