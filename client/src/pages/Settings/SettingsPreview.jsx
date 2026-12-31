import { useEffect, useId, useRef, useState } from 'react';
import { Bell, CalendarClock, Check, ChevronDown, CloudCheck, Info, Undo2 } from 'lucide-react';
import { DEFAULT_UNDO_SECONDS, UNDO_SECONDS } from '../../../../shared/undoCountdown.js';
import { LegalDocuments } from '../../components/LegalDocuments/LegalDocuments.jsx';
import { PreviewAction, PreviewFeedback, PreviewForm, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { settingsChannels, settingsDateTime, settingsNotificationGroups } from '../../data/sampleSettings.js';
import { useTabs } from '../../hooks/useTabs.js';
import { useUndoSettings } from '../../hooks/useUndoCountdown.js';
import './SettingsPreview.css';

const sections = [
  { id: 'notifications', label: 'Notifications', icon: Bell, Panel: NotificationSettings },
  { id: 'date-time', label: 'Date & time', icon: CalendarClock, Panel: DateTimeSettings },
  { id: 'undo', label: 'Undo', icon: Undo2, Panel: UndoSettings },
];

const feedback = {
  empty: { title: 'No preference examples', description: 'Notification and date & time examples would appear here.' },
  skeleton: { title: 'Loading settings' },
  error: { title: 'Settings could not be displayed', description: 'The preference examples are unavailable in this view.' },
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

function ChannelSwitch({ event, channel }) {
  const checked = event.states?.[channel.id];
  if (checked == null) return <span className="settings-preview__no-channel">Unavailable</span>;

  return (
    <button type="button" className="settings-preview__switch" role="switch" disabled
      aria-checked={checked} aria-label={`${channel.label} for ${event.label}`}>
      <span className="settings-preview__switch-track" aria-hidden="true" />
      <span aria-hidden="true">{checked ? 'On' : 'Off'}</span>
    </button>
  );
}

function ChannelColumn({ channel }) {
  const tipId = useId();
  const column = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function dismissOnEscape(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    function dismissOutside(event) {
      if (!column.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('keydown', dismissOnEscape);
    document.addEventListener('pointerdown', dismissOutside);
    return () => {
      document.removeEventListener('keydown', dismissOnEscape);
      document.removeEventListener('pointerdown', dismissOutside);
    };
  }, [open]);

  return (
    <th ref={column} className="settings-preview__channel-column" role="columnheader" scope="col" aria-label={channel.label}
      onPointerLeave={event => {
        if (event.pointerType !== 'touch' && !event.currentTarget.querySelector(':focus-visible')) setOpen(false);
      }}>
      <button className="settings-preview__channel-trigger" type="button" aria-describedby={tipId}
        onPointerEnter={event => { if (event.pointerType !== 'touch') setOpen(true); }}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onClick={() => setOpen(true)}>
        <span>{channel.label}</span><Info size={13} aria-hidden="true" />
      </button>
      <span className="settings-preview__channel-tip" id={tipId} role="tooltip" hidden={!open}>
        {channel.description}
        <span><strong>Example notification</strong> {channel.example}</span>
      </span>
    </th>
  );
}

function NotificationMatrix({ group }) {
  const headingId = useId();

  return (
    <section className="settings-preview__matrix nx-card" aria-labelledby={headingId}>
      <h3 id={headingId}>{group.label}</h3>
      <table role="table" aria-labelledby={headingId}>
        <thead role="rowgroup">
          <tr role="row">
            <th className="settings-preview__event-column" role="columnheader" scope="col">Event</th>
            {settingsChannels.map(channel => <ChannelColumn key={channel.id} channel={channel} />)}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {group.events.map(event => (
            <tr role="row" key={event.id}>
              <th role="rowheader" scope="row">{event.label}</th>
              {settingsChannels.map(channel => (
                <td role="cell" key={channel.id}>
                  <span className="settings-preview__cell-label" aria-hidden="true">{channel.label}</span>
                  <ChannelSwitch event={event} channel={channel} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function NotificationSettings() {
  return (
    <>
      <SectionHeading title="Notification preferences" />
      <p className="settings-preview__hint">Switches show example states and are disabled.</p>
      <div className="settings-preview__groups">
        {settingsNotificationGroups.map(group => <NotificationMatrix key={group.id} group={group} />)}
      </div>
    </>
  );
}

function FormatOptions({ field, hintId, open, onToggle, onClose }) {
  const id = useId();

  return (
    <div className="settings-preview__field" onBlur={event => {
      if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onClose();
    }}>
      <span id={`${id}-label`}>{field.label}</span>
      <button className="settings-preview__option-trigger" type="button" aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`} aria-describedby={hintId} aria-controls={`${id}-options`}
        onClick={onToggle}>
        <span id={`${id}-value`}>{field.value ?? 'Unavailable'}</span><ChevronDown size={17} aria-hidden="true" />
      </button>
      <ul className="settings-preview__options" id={`${id}-options`} aria-labelledby={`${id}-label`} hidden={!open} tabIndex={0}>
        {field.options.map(option => (
          <li key={option.label}><button type="button" disabled><span>{option.label}</span><span>{option.example}</span></button></li>
        ))}
      </ul>
    </div>
  );
}

function DateTimeSettings() {
  const hintId = useId();
  const exampleId = useId();
  const openTrigger = useRef(null);
  const [openField, setOpenField] = useState(null);
  const { fields, example } = settingsDateTime;

  useEffect(() => {
    if (!openField) return;
    function dismissOutside(event) {
      if (!openTrigger.current?.parentElement.contains(event.target)) setOpenField(null);
    }
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [openField]);

  function handleEscape(event) {
    if (event.key !== 'Escape' || !openField) return;
    event.stopPropagation();
    setOpenField(null);
    openTrigger.current?.focus();
  }

  return (
    <>
      <SectionHeading title="Date & time presentation" />
      <p className="settings-preview__hint" id={hintId}>Open a list to inspect the available formats. Example selections are fixed.</p>
      <div className="settings-preview__format-grid">
        <div className="settings-preview__formats nx-card" onKeyDown={handleEscape}>
          {fields.map(field => (
            <FormatOptions key={field.id} field={field} hintId={hintId} open={openField === field.id}
              onClose={() => setOpenField(null)}
              onToggle={event => {
                openTrigger.current = event.currentTarget;
                setOpenField(previous => previous === field.id ? null : field.id);
              }} />
          ))}
        </div>
        <section className="settings-preview__specimen nx-card" aria-labelledby={exampleId}>
          <h3 id={exampleId}>Example display</h3>
          <time dateTime={example.dateTime}><span>{example.date}</span><span>{example.time}</span></time>
          <p>{example.zone}</p>
        </section>
      </div>
    </>
  );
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
  const preview = active !== 'undo';

  return (
    <div className="settings-preview">
      <PreviewForm>
        <header className="settings-preview__header">
          <div>
            <div className="settings-preview__title"><h1>Settings</h1>{preview && <PreviewStatus>Sample data</PreviewStatus>}</div>
            <p>Set your undo countdown and preview notifications, dates and times.</p>
            <LegalDocuments />
          </div>
          {!state && preview && <PreviewAction explanation="Saving is unavailable in this preview.">Save settings</PreviewAction>}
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
