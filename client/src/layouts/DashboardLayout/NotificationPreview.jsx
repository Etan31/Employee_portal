import { useId, useLayoutEffect, useRef } from 'react';
import { useHeaderDisclosure } from './useHeaderDisclosure.js';
import { ArrowRight, Bell, CalendarDays, Clock3, ListChecks, Settings, X } from 'lucide-react';
import { ROUTES } from '../../data/nav.js';
import { canAccess } from '../../utils/access.js';
import { PreviewAction, PreviewFeedback } from '../../components/PreviewUI.jsx';
import './NotificationPreview.css';

const ICONS = { task: ListChecks, leave: CalendarDays, attendance: Clock3, system: Bell };
const settingsRoute = ROUTES.find(route => route.id === 'settings');

// Exceptional variants are isolated review renders, never product switches.
export function NotificationPreviewPanel({ permissions = [], onClose, onNavigate, notifications = [], variant = notifications.length ? 'populated' : 'empty', id }) {
  const titleId = useId();
  const panel = useRef(null);
  const permitted = permissions.includes('notification.read');
  useLayoutEffect(() => {
    if (!permitted) return;
    const measure = () => {
      const element = panel.current;
      if (!element?.offsetWidth) return;
      // Express viewport bounds in local CSS pixels, including browser/text zoom.
      const scale = element.getBoundingClientRect().width / element.offsetWidth;
      element.style.setProperty('--nx-notification-viewport-height', `${window.innerHeight / scale}px`);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [permitted]);
  if (!permitted) return null;
  return <section ref={panel} id={id} tabIndex={-1} className="nx-notification-preview__panel" aria-labelledby={titleId}>
    <header className="nx-notification-preview__heading">
      <div><h2 id={titleId}>Notifications</h2></div>
      <button type="button" className="nx-notification-preview__close" onClick={onClose} aria-label="Close notifications"><X size={20} aria-hidden="true" /></button>
    </header>
    <div className="nx-notification-preview__body">
      {variant === 'populated' ? <>
        <div className="nx-notification-preview__summary"><strong>{notifications.filter(notification => notification.unread).length} unread</strong>
          <PreviewAction explanation="Marking notifications as read is unavailable.">Mark all read</PreviewAction>
        </div>
        <ul className="nx-notification-preview__rows">{notifications.map(notification => {
          const RowIcon = ICONS[notification.type] || Bell;
          return <li key={notification.id} className={notification.unread ? undefined : 'nx-notification-preview__row--read'}>
            <RowIcon size={18} aria-hidden="true" />
            <div><h3><span className="nx-notification-preview__sr-only">{notification.unread ? 'Unread' : 'Read'}</span>{' '}{notification.title}</h3><p>{notification.message}</p><time dateTime={notification.dateTime}>{notification.timeLabel}</time></div>
          </li>;
        })}</ul>
      </> : <>
        {variant === 'empty' && <PreviewFeedback title="No notifications" />}
        {variant === 'skeleton' && <div><PreviewFeedback title="Loading notifications" /><div className="nx-notification-preview__skeleton" aria-hidden="true" /><div className="nx-notification-preview__skeleton" aria-hidden="true" /></div>}
        {variant === 'error' && <PreviewFeedback kind="error" title="Notifications could not be shown" />}
        {variant === 'unavailable' && <PreviewFeedback kind="unavailable" title="Notifications unavailable" />}
      </>}
      {canAccess(settingsRoute, permissions) && <a className="nx-notification-preview__settings" href={settingsRoute.route} onClick={event => {
        if (onNavigate) { event.preventDefault(); onNavigate(settingsRoute.route); }
      }}><Settings size={18} aria-hidden="true" /><span>Notification settings</span><ArrowRight size={16} aria-hidden="true" /></a>}
    </div>
  </section>;
}

export function NotificationPreview({ permissions, open, onOpenChange, onNavigate }) {
  const permitted = permissions.includes('notification.read');
  const { panelId, trigger, close, containerProps } = useHeaderDisclosure(open && permitted, onOpenChange);
  if (!permitted) return null;
  return <div className="nx-notification-preview" {...containerProps}>
    <button ref={trigger} type="button" className="nx-notification-preview__trigger" aria-label="Notifications" aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => onOpenChange(!open)}>
      <Bell size={20} aria-hidden="true" />
    </button>
    {open && <NotificationPreviewPanel id={panelId} permissions={permissions} onNavigate={onNavigate} onClose={close} />}
  </div>;
}
