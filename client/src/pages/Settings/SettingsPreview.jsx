import { useId } from 'react';
import { Bell, CalendarClock, Check, CloudCheck, Undo2 } from 'lucide-react';
import { DEFAULT_UNDO_SECONDS, UNDO_SECONDS } from '../../../../shared/undoCountdown.js';
import { LegalDocuments } from '../../components/LegalDocuments/LegalDocuments.jsx';
import { PreviewFeedback, PreviewField, PreviewForm, PreviewTable, SectionHeading } from '../../components/PreviewUI.jsx';
import { useTabs } from '../../hooks/useTabs.js';
import { useUndoSettings } from '../../hooks/useUndoCountdown.js';
import './SettingsPreview.css';

const sections = [
  { id: 'notifications', label: 'Notifications', icon: Bell, Panel: NotificationSettings },
  { id: 'date-time', label: 'Date & time', icon: CalendarClock, Panel: DateTimeSettings },
  { id: 'undo', label: 'Undo', icon: Undo2, Panel: UndoSettings },
];

const feedback = {
  empty: { title: 'No preferences to display' },
  skeleton: { title: 'Loading settings' },
  error: { title: 'Settings could not be displayed' },
  unavailable: { title: 'Settings unavailable', description: 'There are no preference controls to inspect in this view.' },
};

function SettingsTabs({ id, selected, onSelect }) {
  function handleKey(event, index) {
    const last = sections.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSelect(sections[next].id);
    event.currentTarget.parentElement.children[next].focus();
  }

  return (
    <div className="settings-preview__tabs" role="tablist" aria-label="Settings sections">
      {sections.map(({ id: section, label, icon: Icon }, index) => (
        <button key={section} type="button" role="tab" id={`${id}-tab-${section}`}
          aria-controls={`${id}-panel-${section}`} aria-selected={selected === section} tabIndex={selected === section ? 0 : -1}
          onClick={() => onSelect(section)} onKeyDown={event => handleKey(event, index)}>
          <Icon size={17} aria-hidden="true" />{label}
        </button>
      ))}
    </div>
  );
}

const notificationColumns = [
  { key: 'event', label: 'Event' },
  { key: 'email', label: 'Email' },
  { key: 'emailCc', label: 'Email CC' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'inApp', label: 'In-app' },
];

function NotificationSettings() {
  return <section className="nx-card settings-preview__matrix">
    <PreviewTable caption="Notification preferences" columns={notificationColumns} rows={[]}
      empty="No notification preferences are available." />
  </section>;
}

function DateTimeSettings() {
  return <section className="nx-card settings-preview__formats">
    <SectionHeading title="Date and time preferences" />
    <PreviewField label="Date format" hint="No format loaded" />
    <PreviewField label="Time format" hint="No format loaded" />
    <PreviewField label="Time zone" hint="No time zone loaded" />
  </section>;
}

function UndoSettings() {
  const countdown = useUndoSettings();
  const id = useId();
  if (!countdown) return <PreviewFeedback kind="unavailable" title="Account settings unavailable" />;
  const { seconds, pending, changeDuration, selectedOption } = countdown;

  return (
    <section className="settings-undo nx-card" aria-labelledby={id}>
      <div className="settings-undo__row">
        <div>
          <SectionHeading title="Undo countdown" id={id} />
          <p id={`${id}-hint`}>Choose how long Undo stays available. The default is {DEFAULT_UNDO_SECONDS} seconds.</p>
        </div>
        <fieldset aria-labelledby={id} aria-describedby={`${id}-hint`} aria-busy={pending !== null}>
          {UNDO_SECONDS.map(value => (
            <label key={value}>
              <input type="radio" name="undo-seconds" value={value} aria-label={`${value} seconds`}
                ref={value === seconds ? selectedOption : null}
                checked={(pending ?? seconds) === value} aria-disabled={pending !== null}
                onChange={() => changeDuration(value)} />
              <span><Check size={16} aria-hidden="true" />{value} sec</span>
            </label>
          ))}
        </fieldset>
      </div>
      <p className="settings-undo__sync">
        <CloudCheck size={17} aria-hidden="true" />
        {pending !== null ? 'Saving to your account…' : 'Changes save automatically across all your roles and devices.'}
      </p>
    </section>
  );
}

export default function SettingsPreview({ variant = 'populated', initialSection }) {
  const id = useId();
  const { active, setActive } = useTabs(sections.find(section => section.id === initialSection)?.id ?? sections[0].id);
  const state = Object.hasOwn(feedback, variant) ? feedback[variant] : null;

  return (
    <div className="settings-preview">
      <PreviewForm>
        <header className="settings-preview__header">
          <div>
            <div className="settings-preview__title"><h1>Settings</h1></div>
            <LegalDocuments />
          </div>
        </header>
        {state ? (
          <PreviewFeedback kind={variant} title={state.title}>
            {state.description}
            {variant === 'skeleton' && <span className="settings-preview__skeleton" aria-hidden="true"><span /><span /><span /></span>}
          </PreviewFeedback>
        ) : (
          <>
            <SettingsTabs id={id} selected={active} onSelect={setActive} />
            {sections.map(({ id: section, Panel }) => (
              <div key={section} className="settings-preview__panel" role="tabpanel" id={`${id}-panel-${section}`}
                aria-labelledby={`${id}-tab-${section}`} tabIndex={0} hidden={active !== section}>
                {active === section && <Panel />}
              </div>
            ))}
          </>
        )}
      </PreviewForm>
    </div>
  );
}
