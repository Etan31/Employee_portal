import { useEffect, useId, useRef, useState } from 'react';
import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { ChartNoAxesColumn, ChevronDown, ChevronRight, ListChecks, Search, X } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewForm, PreviewStatus, PreviewTable,
  SectionHeading,
} from '../../components/PreviewUI.jsx';
import { team, teamTasks, workload } from '../../data/workspace/manager.js';
import { ManagerChart, ManagerPage } from './ManagerPage.jsx';
import './TeamTasks.css';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();
const workloadData = {
  labels: team.map(person => person.name.split(' ')[0]),
  datasets: [{
    label: 'Open tasks',
    data: team.map(person => person.openTasks),
    backgroundColor: chartColor('--nx-primary'),
    borderRadius: 4,
    maxBarThickness: 18,
  }],
};
const workloadOptions = {
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  scales: {
    x: {
      beginAtZero: true,
      max: workload.scaleMax,
      grid: { color: chartColor('--nx-border') },
      ticks: { stepSize: 1, color: chartColor('--nx-text-soft') },
    },
    y: {
      grid: { display: false },
      ticks: { color: chartColor('--nx-text-soft') },
    },
  },
  plugins: {
    legend: { display: false },
    tooltip: { callbacks: { title: ([item]) => team[item.dataIndex].name } },
  },
};
const workloadColumns = [
  { key: 'person', label: 'Direct report' },
  { key: 'count', label: 'Open tasks' },
];
const workloadRows = team.map(({ id, name, openTasks }) => ({
  id,
  person: <div className="mgr-tasks__workload-person">
    <span>{name}</span>
    <span className="mgr-tasks__mobile-bar" aria-hidden="true">
      <span style={{ inlineSize: `${openTasks / workload.scaleMax * 100}%` }} />
    </span>
  </div>,
  count: openTasks,
}));

const statusTones = { Blocked: 'danger', Complete: 'positive' };
const priorityTones = { High: 'warning', Critical: 'danger' };
const taskColumns = ['Task', 'Current owner', 'Priority', 'Due date', 'Status'];

function TeamWorkload() {
  const headingId = useId();
  return <section className="mgr-panel mgr-tasks__workload" aria-labelledby={headingId}>
    <SectionHeading id={headingId} title="Team workload" icon={ChartNoAxesColumn} />
    <p className="mgr-tasks__context">Open tasks by direct report</p>
    <dl className="mgr-tasks__metrics">
      <div><dt>Open tasks</dt><dd>{workload.open ?? 'Unavailable'}</dd></div>
      <div><dt>Completed tasks</dt><dd>{workload.completed ?? 'Unavailable'}</dd></div>
      <div><dt>Direct reports</dt><dd>{team.length}</dd></div>
    </dl>
    <div className="mgr-tasks__workload-layout">
      {workloadRows.length > 0 && <ManagerChart className="nx-preview-chart mgr-tasks__chart">
        <Bar data={workloadData} options={workloadOptions}
          aria-label="Open tasks by direct report. The workload table includes the same values." />
      </ManagerChart>}
      <PreviewTable caption="Workload by person" columns={workloadColumns} rows={workloadRows} />
    </div>
  </section>;
}

const employees = team.map(({ name }) => {
  const count = teamTasks.filter(task => task.owner === name).length;
  return { value: name, context: `${count} ${count === 1 ? 'task' : 'tasks'}` };
});

function TaskFilter({ query, onChange, people, tasks }) {
  const listId = useId();
  const input = useRef(null);
  const [menu, setMenu] = useState(null);
  const [active, setActive] = useState(-1);
  const owners = menu?.browse ? employees : people;
  const ids = (menu?.browse ? teamTasks : tasks).map(task => ({ value: task.id, context: task.owner }));
  const options = [...owners, ...ids];
  const open = Boolean(menu && options.length);
  const activeId = open && active >= 0 ? `${listId}-${active}` : undefined;

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  function showOptions(browse = false) {
    const { top, bottom } = input.current.getBoundingClientRect();
    const above = top - (input.current.closest('main')?.getBoundingClientRect().top ?? 0);
    const below = window.innerHeight - bottom;
    setMenu({ browse, above: above > below, room: Math.max(above, below) });
    setActive(-1);
  }

  function closeOptions() {
    setActive(-1);
    setMenu(null);
  }

  function choose(value) {
    onChange(value);
    closeOptions();
    input.current.focus();
  }

  function handleKey(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      closeOptions();
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (active >= 0) choose(options[active].value);
      else closeOptions();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) showOptions(!options.length);
      const last = (options.length || employees.length + teamTasks.length) - 1;
      if (event.key === 'ArrowDown') setActive(active < last ? active + 1 : 0);
      else setActive(active > 0 ? active - 1 : last);
    }
  }

  function optionGroup(label, items, start) {
    if (!items.length) return null;
    return <div role="group" aria-label={label}>
      <div className="mgr-tasks__group" aria-hidden="true">{label}</div>
      {items.map(({ value, context }, index) => (
        <div key={value} id={`${listId}-${start + index}`} role="option" aria-selected={start + index === active}
          onClick={() => choose(value)}>
          <strong>{value}</strong><span>{context}</span>
        </div>
      ))}
    </div>;
  }

  return <div className="mgr-tasks__filter">
    <Search size={17} aria-hidden="true" />
    <input ref={input} type="text" role="combobox" autoComplete="off"
      placeholder="Employee or task ID" aria-label="Filter tasks by employee name or task ID"
      aria-expanded={open} aria-controls={open ? listId : undefined}
      aria-autocomplete="list" aria-activedescendant={activeId} value={query}
      onClick={() => showOptions()} onBlur={closeOptions} onKeyDown={handleKey}
      onChange={event => {
        onChange(event.target.value);
        showOptions();
      }} />
    {query && <button type="button" aria-label="Clear task filter" onClick={() => choose('')}>
      <X size={16} aria-hidden="true" />
    </button>}
    <button type="button" tabIndex={-1} aria-label="Show task filters" aria-expanded={open}
      onMouseDown={event => event.preventDefault()}
      onClick={() => {
        input.current.focus();
        if (open) closeOptions();
        else showOptions(true);
      }}>
      <ChevronDown size={17} aria-hidden="true" />
    </button>
    {open && <div className="mgr-tasks__suggestions" data-above={menu.above}
      style={{ '--menu-room': `${menu.room}px` }}
      id={listId} role="listbox" aria-label="Employees and task IDs" onMouseDown={event => event.preventDefault()}>
      {optionGroup('Employees', owners, 0)}
      {optionGroup('Task IDs', ids, owners.length)}
    </div>}
  </div>;
}

function TaskList({ onOpen }) {
  const headingId = useId();
  const [query, setQuery] = useState('');
  const normalize = text => text.toLowerCase().replaceAll('-', '');
  const terms = normalize(query).trim().split(/\s+/);
  const matches = text => {
    const value = normalize(text);
    return terms.every(term => value.includes(term));
  };
  const tasks = teamTasks.filter(task => matches(`${task.owner ?? ''} ${task.id}`));
  const people = employees.filter(person => matches(person.value));

  return <section className="mgr-panel mgr-tasks__list" aria-labelledby={headingId}>
    <div className="mgr-tasks__toolbar">
      <div className="mgr-tasks__title">
        <SectionHeading id={headingId} title="Task list" icon={ListChecks} />
        <span role="status">{tasks.length} of {teamTasks.length} tasks</span>
      </div>
      <TaskFilter query={query} onChange={setQuery} people={people} tasks={tasks} />
    </div>
    {tasks.length ? <table className="nx-preview-table mgr-tasks__table" role="table">
      <caption className="nx-sr-only">Tasks assigned to direct reports</caption>
      <thead role="rowgroup"><tr role="row">
        {taskColumns.map(label => <th role="columnheader" scope="col" key={label}>{label}</th>)}
      </tr></thead>
      <tbody role="rowgroup">{tasks.map(task => <tr key={task.id} role="row">
        <th scope="row" role="rowheader">
          <button type="button" className="mgr-tasks__open" aria-haspopup="dialog" onClick={() => onOpen(task)}>
            <span><span className="mgr-tasks__task-title">{task.title}</span><span className="mgr-tasks__id">{task.id}</span></span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </th>
        <td role="cell"><span className="mgr-tasks__mobile-label" aria-hidden="true">Current owner</span>{task.owner ?? 'Unavailable'}</td>
        <td role="cell"><span className="mgr-tasks__mobile-label" aria-hidden="true">Priority</span><PreviewStatus tone={priorityTones[task.priority]}>{task.priority ?? 'Unavailable'}</PreviewStatus></td>
        <td role="cell"><span className="mgr-tasks__mobile-label" aria-hidden="true">Due date</span>{task.due ?? 'Unavailable'}</td>
        <td role="cell"><span className="mgr-tasks__mobile-label" aria-hidden="true">Status</span><PreviewStatus tone={statusTones[task.status]}>{task.status ?? 'Unavailable'}</PreviewStatus></td>
      </tr>)}</tbody>
    </table> : <p className="mgr-tasks__empty">No matching tasks. Try another employee name or task ID.</p>}
  </section>;
}

function AssigneeOptions({ owner }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  return <div className="nx-preview-options mgr-tasks__options">
    <button className="mgr-button" type="button" aria-expanded={expanded} aria-controls={listId}
      onClick={() => setExpanded(open => !open)}>
      View assignee options <ChevronDown size={16} aria-hidden="true" />
    </button>
    <div id={listId} hidden={!expanded}>
      <ul aria-label="Assignee options">{team.map(person => <li key={person.id}>
        <button type="button" disabled>{person.name}{person.name === owner && <small>Current owner</small>}</button>
      </li>)}</ul>
    </div>
  </div>;
}

function TaskDetail({ task, onClose }) {
  return <PreviewDialog title={task.title} onClose={onClose} variant="detail">
    <div className="mgr-tasks__detail-meta">
      <span className="mgr-tasks__id">{task.id}</span>
    </div>
    {task.description && <p className="mgr-tasks__description">{task.description}</p>}
    <LabeledRows rows={[
      ['Priority', <PreviewStatus tone={priorityTones[task.priority]}>{task.priority ?? 'Unavailable'}</PreviewStatus>],
      ['Due date', task.due],
      ['Status', <PreviewStatus tone={statusTones[task.status]}>{task.status ?? 'Unavailable'}</PreviewStatus>],
      ['Current owner', task.owner],
    ]} />
    {task.proposedOwner && <div className="mgr-tasks__assignment">
      <h3>Reassignment preview</h3>
      <PreviewForm>
        <LabeledRows rows={[['Proposed owner', task.proposedOwner]]} />
        <AssigneeOptions owner={task.owner} />
        <PreviewAction explanation="Task reassignment is unavailable.">Reassign task</PreviewAction>
        <button type="button" className="mgr-button" onClick={onClose}>Cancel</button>
      </PreviewForm>
    </div>}
  </PreviewDialog>;
}

export function TeamTasks({ state }) {
  const [task, setTask] = useState(null);
  return <ManagerPage title="Team Tasks" state={state} empty="No team tasks to show." className="mgr-tasks">
    <TeamWorkload />
    <TaskList onOpen={setTask} />
    {task && <TaskDetail task={task} onClose={() => setTask(null)} />}
  </ManagerPage>;
}
