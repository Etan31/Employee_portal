import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { ArrowRight, Bell, CalendarDays, Clock3, ListChecks, Settings, X } from 'lucide-react';
import { ROUTES } from '../../data/nav.js';
import { sampleNotifications, sampleNotificationSummary } from '../../data/sampleNotifications.js';
import { canAccess } from '../../utils/access.js';
import { PreviewAction, PreviewFeedback } from '../../components/PreviewUI.jsx';
import './NotificationPreview.css';

const ICONS = { task: ListChecks, leave: CalendarDays, attendance: Clock3, system: Bell };
const settingsRoute = ROUTES.find(route => route.id === 'settings');

// Exceptional variants are isolated review renders, never product switches.
export function NotificationPreviewPanel({ permissions = [], onClose, onNavigate, variant = 'populated', id }) {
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
  return <section ref={panel} id={id} className="nx-notification-preview__panel" aria-labelledby={titleId}>
    <header className="nx-notification-preview__heading">
      <div><h2 id={titleId}>Notifications</h2><span className="nx-notification-preview__sample">Sample data</span></div>
      <button type="button" className="nx-notification-preview__close" onClick={onClose} aria-label="Close notifications"><X size={20} aria-hidden="true" /></button>
    </header>
    <div className="nx-notification-preview__body">
      <p className="nx-notification-preview__date">As of <time dateTime={sampleNotificationSummary.dateTime}>{sampleNotificationSummary.asOf}</time></p>
      {variant === 'populated' ? <>
        <div className="nx-notification-preview__summary"><strong>{sampleNotificationSummary.unreadCount} unread examples</strong>
          <PreviewAction explanation="Read status is fixed in this preview.">Mark all read</PreviewAction>
        </div>
        <ul className="nx-notification-preview__rows">{sampleNotifications.map(notification => {
          const RowIcon = ICONS[notification.type] || Bell;
          return <li key={notification.id} className={notification.unread ? undefined : 'nx-notification-preview__row--read'}>
            <RowIcon size={18} aria-hidden="true" />
            <div><h3><span className="nx-notification-preview__sr-only">{notification.unread ? 'Unread' : 'Read'}</span>{' '}{notification.title}</h3><p>{notification.message}</p><time dateTime={notification.dateTime}>{notification.timeLabel}</time></div>
          </li>;
        })}</ul>
      </> : <>
        {variant === 'empty' && <PreviewFeedback title="No notifications">There are no messages in this prepared empty example.</PreviewFeedback>}
        {variant === 'skeleton' && <div><PreviewFeedback title="Loading layout example">Static placeholders. No notifications are being loaded.</PreviewFeedback><div className="nx-notification-preview__skeleton" aria-hidden="true" /><div className="nx-notification-preview__skeleton" aria-hidden="true" /></div>}
        {variant === 'error' && <PreviewFeedback kind="error" title="Notifications could not be shown">Example error layout. Close this panel to return to your workspace.</PreviewFeedback>}
        {variant === 'unavailable' && <PreviewFeedback kind="unavailable" title="Notifications unavailable">Notifications are unavailable in this prepared example. Your permitted workspace tools remain accessible.</PreviewFeedback>}
      </>}
      {canAccess(settingsRoute, permissions) && <a className="nx-notification-preview__settings" href={settingsRoute.route} onClick={event => {
        if (onNavigate) { event.preventDefault(); onNavigate(settingsRoute.route); }
      }}><Settings size={18} aria-hidden="true" /><span>Notification settings</span><ArrowRight size={16} aria-hidden="true" /></a>}
    </div>
  </section>;
}

export function NotificationPreview({ permissions, open, onOpenChange, onNavigate }) {
  const container = useRef(null);
  const trigger = useRef(null);
  const panelId = useId();
  const permitted = permissions.includes('notification.read');
  useEffect(() => {
    if (!open || !permitted) return;
    const dismiss = event => {
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      if (event.type === 'pointerdown' && container.current?.contains(event.target)) return;
      // Keep restored focus when dismissing onto non-interactive page content.
      if (event.type === 'pointerdown' && !event.target.closest('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')) event.preventDefault();
      if (event.type === 'keydown') { event.preventDefault(); event.stopPropagation(); }
      onOpenChange(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', dismiss); };
  }, [open, permitted, onOpenChange]);
  if (!permitted) return null;
  return <div ref={container} className="nx-notification-preview" onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onOpenChange(false);
  }}>
    <button ref={trigger} type="button" className="nx-notification-preview__trigger" aria-label={`Notifications, ${sampleNotificationSummary.unreadCount} unread examples`} aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => onOpenChange(!open)}>
      <Bell size={20} aria-hidden="true" /><span className="nx-notification-preview__badge" aria-hidden="true">{sampleNotificationSummary.unreadCount}</span>
    </button>
    {open && <NotificationPreviewPanel id={panelId} permissions={permissions} onNavigate={onNavigate} onClose={() => { onOpenChange(false); trigger.current?.focus(); }} />}
  </div>;
}
