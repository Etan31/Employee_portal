import { useId, useState } from 'react';
import {
  CalendarDays, ChevronDown, ChevronRight, CircleAlert, CircleCheck, ClipboardList, Flag, History, MessageSquare, Paperclip, Plus, Search,
} from 'lucide-react';
import {
  PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm, PreviewStatus,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { sampleTaskCreation, sampleTaskLists, sampleTaskSnapshot, taskStatusTransitions } from '../../data/sampleTasks.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { TaskLinkedReferences, TaskReferenceDialog } from './TaskTicketReferences.jsx';
import { useTaskBoxPreview } from './useTaskBoxPreview.js';
import './TaskBoxPreview.css';

const taskRoute = ROUTES.find(route => route.id === 'task-box');
const tabs = [
  { id: 'assigned', label: 'Assigned to me' },
  { id: 'raised', label: 'Raised by me' },
];
const priorityTones = { Critical: 'danger', High: 'warning', Medium: 'neutral', Low: 'neutral' };
const statusTones = { Blocked: 'warning', Complete: 'positive' };
const queueFilters = ['All', 'Overdue', 'Blocked'];
const requestActions = ['Request reassignment', 'Request due-date change'];
const taskNotes = {
  Blocked: { title: 'Blocker reason', field: 'blockerReason', icon: CircleAlert, tone: 'warning' },
  Complete: { title: 'Resolution / handover note', field: 'resolutionNote', icon: CircleCheck, tone: 'positive' },
};

function TaskTabs({ id, selected, onSelect }) {
  function handleKey(event, index) {
    const nextIndex = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    onSelect(tabs[nextIndex].id);
    event.currentTarget.parentElement.children[nextIndex].focus();
  }

  return <div className="taskbox-preview__tabs" role="tablist" aria-label="Task lists">
    {tabs.map(({ id: tab, label }, index) => <button key={tab} id={`${id}-${tab}`} type="button" role="tab"
      aria-controls={id} aria-selected={selected === tab} tabIndex={selected === tab ? 0 : -1}
      onClick={() => onSelect(tab)} onKeyDown={event => handleKey(event, index)}>
      {label}
    </button>)}
  </div>;
}

function TaskQueueControls({ onOpenHistory }) {
  const hint = useId();
  return <div className="taskbox-preview__queue-controls">
    <label className="taskbox-preview__search">
      <Search size={16} aria-hidden="true" />
      <span className="nx-sr-only">Search tasks</span>
      <input type="search" placeholder="Search tasks" aria-describedby={hint} readOnly />
    </label>
    <div className="taskbox-preview__filters" role="group" aria-label="Task filters" aria-describedby={hint}>
      {queueFilters.map(filter => <button key={filter} type="button" disabled aria-pressed={filter === 'All'}>{filter}</button>)}
    </div>
    <div className="taskbox-preview__queue-footer">
      <p className="taskbox-preview__muted" id={hint}>My task search and filters are unavailable in this preview.</p>
      <button className="taskbox-preview__reference-button" type="button" aria-haspopup="dialog" onClick={onOpenHistory}>
        <History size={16} aria-hidden="true" /> Past tickets
      </button>
    </div>
  </div>;
}

function SampleLabel() {
  return <span className="taskbox-preview__sample">Sample data</span>;
}

function TaskBadges({ task }) {
  return <span className="taskbox-preview__badges">
    <PreviewStatus tone={priorityTones[task.priority]}>
      <Flag size={13} aria-hidden="true" /> {task.priority ? `${task.priority} priority` : 'Priority unavailable'}
    </PreviewStatus>
    <PreviewStatus tone={statusTones[task.status]}>{task.status ?? 'Status unavailable'}</PreviewStatus>
  </span>;
}

function TaskDeadline({ task, showTime = false }) {
  return <span className="taskbox-preview__deadline">
    <span className="taskbox-preview__date">
      <CalendarDays size={14} aria-hidden="true" />
      {task.due ? <time dateTime={task.due.dateTime}>
        {!showTime && 'Due '}{task.due.label}{showTime && task.due.time && ` at ${task.due.time}`}
      </time> : 'Due date unavailable'}
    </span>
    {task.deadlineStatus && <PreviewStatus tone={task.deadlineStatus === 'Overdue' ? 'danger' : 'warning'}>
      {task.deadlineStatus}
    </PreviewStatus>}
  </span>;
}

function TaskRow({ task, selected, useSheet, detailId, onOpen, linked }) {
  const id = useId();
  return <li>
    <button className="taskbox-preview__row" type="button" autoFocus={linked}
      aria-labelledby={`${id}-title`} aria-describedby={`${id}-meta`}
      aria-haspopup={useSheet ? 'dialog' : undefined} aria-controls={useSheet ? undefined : detailId}
      aria-pressed={useSheet ? undefined : selected} onClick={() => onOpen(task)}>
      <span className="taskbox-preview__row-main">
        <span className="taskbox-preview__reference">{task.id}</span>
        <span className="taskbox-preview__row-title" id={`${id}-title`}>{task.title}</span>
        <span className="taskbox-preview__row-meta" id={`${id}-meta`}>
          <TaskBadges task={task} />
          <TaskDeadline task={task} />
        </span>
      </span>
      <ChevronRight size={18} aria-hidden="true" className="taskbox-preview__chevron" />
    </button>
  </li>;
}

function AttachmentNames({ files }) {
  return files?.length ? <ul className="taskbox-preview__attachments">
    {files.map(file => <li key={file}><Paperclip size={16} aria-hidden="true" />{file}</li>)}
  </ul> : <p className="taskbox-preview__muted">No attachments.</p>;
}

function TaskActionMenu({ group, label, options, hint }) {
  function dismissWithEscape(event) {
    const disclosure = event.currentTarget;
    if (event.key !== 'Escape' || !disclosure.open) return;
    event.preventDefault();
    event.stopPropagation();
    disclosure.open = false;
    disclosure.querySelector('summary').focus();
  }

  return <details name={group} className="taskbox-preview__menu" onKeyDown={dismissWithEscape}>
    <summary tabIndex={0}>{label}<ChevronDown size={15} aria-hidden="true" /></summary>
    <div className="taskbox-preview__menu-panel">
      {options.length > 0 && <ul>
        {options.map(option => <li key={option}><button type="button" disabled>{option}</button></li>)}
      </ul>}
      <p className="taskbox-preview__muted">{hint}</p>
    </div>
  </details>;
}

function TaskActionBar({ task }) {
  const group = useId();
  const transitions = taskStatusTransitions[task.status] ?? [];
  return <div className="taskbox-preview__action-bar">
    <TaskBadges task={task} />
    <div className="taskbox-preview__menus">
      <TaskActionMenu group={group} label="Change status" options={transitions}
        hint={transitions.length ? 'Status changes are unavailable in this preview.' : 'No status transitions in this preview.'} />
      <TaskActionMenu group={group} label="Actions" options={requestActions} hint="Requests are unavailable in this preview." />
    </div>
  </div>;
}

function TaskNote({ task }) {
  const note = taskNotes[task.status];
  if (!note) return null;
  const { title, field, icon: Icon, tone } = note;

  return <section className={`taskbox-preview__note taskbox-preview__note--${tone}`}>
    <Icon size={17} aria-hidden="true" />
    <div><h3>{title}</h3><p>{task[field] ?? 'No note provided.'}</p></div>
  </section>;
}

function TaskActivity({ entries }) {
  return <section className="taskbox-preview__detail-section taskbox-preview__activity">
    <h3>Activity &amp; comments</h3>
    <div className="taskbox-preview__composer">
      <label>Comment <textarea rows={2} disabled placeholder="Write a comment…" /></label>
      <PreviewAction explanation="Posting comments is unavailable in this preview.">Post comment</PreviewAction>
    </div>
    {entries?.length ? <ol className="taskbox-preview__timeline">
      {entries.map(entry => {
        const isStatus = entry.type === 'status';
        const Icon = isStatus ? Flag : MessageSquare;
        return <li key={entry.id}>
          <span className="taskbox-preview__event-icon"><Icon size={14} aria-hidden="true" /></span>
          <div className="taskbox-preview__event">
            <div className="taskbox-preview__event-meta">
              <strong>{entry.actor?.name ?? 'Unknown author'}</strong>
              <time dateTime={entry.dateTime}>{entry.dateLabel}</time>
            </div>
            {isStatus ? <p>{entry.from ? `Changed status from ${entry.from} to ${entry.to}.` : `Set status to ${entry.to}.`}</p>
              : <p>{entry.mentions?.map(person => <strong className="taskbox-preview__mention" key={person.id}>@{person.name} </strong>)}{entry.text}</p>}
          </div>
        </li>;
      })}
    </ol> : <p className="taskbox-preview__muted">No activity yet.</p>}
  </section>;
}

function TaskDetails({ task, linkedIds, onLinkChange }) {
  return <>
    <TaskActionBar key={task.id} task={task} />
    <dl className="taskbox-preview__facts">
      <div className="taskbox-preview__due"><dt>Due date</dt><dd><TaskDeadline task={task} showTime /></dd></div>
      <div><dt>Assignee</dt><dd>{task.assignee?.name ?? 'Unassigned'}</dd></div>
      <div><dt>Raised by</dt><dd>{task.creator?.name ?? 'Unavailable'}</dd></div>
    </dl>
    <TaskNote task={task} />
    <section className="taskbox-preview__detail-section">
      <h3>Description</h3>
      <p>{task.description ?? 'No description provided.'}</p>
    </section>
    <section className="taskbox-preview__detail-section">
      <h3>Labels</h3>
      {task.labels?.length ? <ul className="taskbox-preview__labels">
        {task.labels.map(label => <li key={label}><PreviewStatus>{label}</PreviewStatus></li>)}
      </ul> : <p className="taskbox-preview__muted">No labels.</p>}
    </section>
    <section className="taskbox-preview__detail-section">
      <h3>Attachments</h3>
      <AttachmentNames files={task.attachments} />
    </section>
    <TaskLinkedReferences linkedIds={linkedIds} onChange={onLinkChange} />
    <TaskActivity entries={task.activity} />
  </>;
}

function TaskCreationDialog({ onClose, raisedBy }) {
  const task = sampleTaskCreation;
  const [linkedIds, setLinkedIds] = useState([]);
  return <PreviewDialog title="Create task" variant="form" onClose={onClose}
    className="nx-preview-dialog taskbox-preview__dialog">
    <SampleLabel />
    <PreviewForm>
      <PreviewField label="Title" value={task.title} />
      <label className="nx-preview-field">
        <span>Description</span>
        <textarea readOnly rows={3} value={task.description} />
      </label>
      <div className="taskbox-preview__form-grid">
        <PreviewField label="Assignee" value={task.assignee} />
        <PreviewField label="Raised by" value={raisedBy} hint="Signed-in account" />
      </div>
      <fieldset className="taskbox-preview__priority" disabled>
        <legend>Priority</legend>
        {Object.keys(priorityTones).map(priority => <label key={priority}>
          <input type="radio" name="priority" checked={priority === task.priority} readOnly /> {priority}
        </label>)}
      </fieldset>
      <div className="taskbox-preview__form-grid">
        <PreviewField label="Due date" value={task.due} />
        <PreviewField label="Labels" value={task.labels} />
      </div>
      <TaskLinkedReferences linkedIds={linkedIds} onChange={setLinkedIds} />
      <section className="taskbox-preview__detail-section">
        <h3>Attachments</h3>
        <AttachmentNames files={task.attachments} />
        <p className="taskbox-preview__muted">Adding files is unavailable in this preview.</p>
      </section>
      <div className="taskbox-preview__form-actions">
        <PreviewAction explanation="Creating a task is unavailable in this preview.">Create task</PreviewAction>
        <button type="button" className="taskbox-preview__cancel" onClick={onClose}>Cancel</button>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

const feedback = {
  empty: { assigned: 'No assigned tasks', raised: 'No tasks raised' },
  'no-results': { title: 'No matching tasks', note: 'No tasks match this search and filter combination.' },
  skeleton: { title: 'Loading tasks' },
  error: { title: 'Tasks could not be displayed', note: 'Task details are unavailable.' },
  unavailable: { title: 'Task Box is unavailable' },
};

function TaskListFeedback({ state, tab }) {
  return <div className="taskbox-preview__feedback">
    <PreviewFeedback kind={state} title={feedback[state][tab] ?? feedback[state].title}>
      {state === 'skeleton' ? <span className="taskbox-preview__skeleton" aria-hidden="true"><i /><i /><i /></span> : feedback[state].note}
    </PreviewFeedback>
  </div>;
}

// Exceptional states are rendered only in isolated reviews.
export function TaskBoxView({ canCreate = false, state = 'populated', raisedBy = 'Unavailable', initialItemId }) {
  const listId = useId();
  const detailId = useId();
  const {
    tab, selectTab, selectedTask, openTask, useSheet, dialog, openCreation, openHistory, closeDialog, linkedIdsByTask, updateTaskLinks,
  } = useTaskBoxPreview(sampleTaskLists.assigned.find(task => task.id === initialItemId));
  const tasks = state === 'populated' ? sampleTaskLists[tab] : [];
  const task = tasks.length ? selectedTask ?? tasks[0] : null;
  const showQueueControls = ['populated', 'empty', 'no-results'].includes(state);
  const showCreate = canCreate && showQueueControls;
  const taskDetails = task && <TaskDetails key={task.id} task={task} linkedIds={linkedIdsByTask[task.id] ?? []}
    onLinkChange={linkedIds => updateTaskLinks(task.id, linkedIds)} />;

  return <section className="taskbox-preview">
    <header className="taskbox-preview__header">
      <h1>Task Box</h1>
      <div className="taskbox-preview__context">
        <SampleLabel />
        <span>As of <time dateTime={sampleTaskSnapshot.dateTime}>{sampleTaskSnapshot.label}</time></span>
      </div>
      {showCreate && <button type="button" className="taskbox-preview__create"
        aria-haspopup="dialog" onClick={openCreation}>
        <Plus size={18} aria-hidden="true" />Create
      </button>}
    </header>

    <div className="taskbox-preview__layout">
      <div className="taskbox-preview__card">
        <TaskTabs id={listId} selected={tab} onSelect={selectTab} />
        <div role="tabpanel" id={listId} aria-labelledby={`${listId}-${tab}`} tabIndex={tasks.length ? undefined : 0}>
          {showQueueControls && <TaskQueueControls onOpenHistory={openHistory} />}
          {tasks.length ? <ul className="taskbox-preview__list">
            {tasks.map(row => <TaskRow key={row.id} task={row} selected={task.id === row.id}
              linked={tab === 'assigned' && row.id === initialItemId} useSheet={useSheet} detailId={detailId} onOpen={openTask} />)}
          </ul> : <TaskListFeedback state={state === 'populated' ? 'empty' : state} tab={tab} />}
        </div>
      </div>

      {!useSheet && task && <section className="taskbox-preview__card taskbox-preview__detail" id={detailId} aria-labelledby={`${detailId}-title`}>
        <div className="taskbox-preview__detail-heading">
          <span className="taskbox-preview__reference"><ClipboardList size={16} aria-hidden="true" />{task.id}</span>
          <SampleLabel />
        </div>
        <h2 id={`${detailId}-title`}>{task.title}</h2>
        {taskDetails}
      </section>}
    </div>

    {useSheet && dialog === 'detail' && task && <PreviewDialog title={task.title} onClose={closeDialog}
      className="nx-preview-dialog taskbox-preview__dialog taskbox-preview__dialog--sheet">
      <div className="taskbox-preview__detail-heading">
        <span className="taskbox-preview__reference">{task.id}</span><SampleLabel />
      </div>
      {taskDetails}
    </PreviewDialog>}
    {showCreate && dialog === 'create' && <TaskCreationDialog onClose={closeDialog} raisedBy={raisedBy} />}
    {showQueueControls && dialog === 'history' && <TaskReferenceDialog onClose={closeDialog} />}
  </section>;
}

export default function TaskBoxPreview({ initialItemId }) {
  const { permissions, profile, user } = useAuth();
  if (!canAccess(taskRoute, permissions)) return null;

  const employeeName = `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim();
  const raisedBy = employeeName || user?.email?.split('@')[0] || 'Unavailable';
  return <TaskBoxView canCreate raisedBy={raisedBy} initialItemId={initialItemId} />;
}
