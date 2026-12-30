import { useEffect, useId, useRef } from "react";
import { ERROR_CONTENT } from "./errorContent.js";
import { useAuth } from "../../hooks/auth.hooks.jsx";
import { useNavigation } from "../../hooks/useNavigation.js";
import { NAV_ITEMS, ROUTES } from "../../data/nav.js";
import { canAccess, permittedItems, homeRoute } from '../../utils/access.js';
import "./ErrorPage.css";

const LAST_ROUTE_KEY = "nx:lastValidRoute";

export function ErrorPage({
  code,
  standalone = false,
  detail,
  primaryAction,
  secondaryAction,
  showQuickLinks = false,
}) {
  const { navigate } = useNavigation();
  const { permissions } = useAuth();
  const headingRef = useRef(null);
  const titleId = useId();
  const Container = standalone ? 'main' : 'section';

  useEffect(() => {
    headingRef.current?.focus();
  }, [code]);

  const { icon: Icon, title, message, tone } = ERROR_CONTENT[code] || ERROR_CONTENT[500];

  const goBack = () => {
    const lastRoute = sessionStorage.getItem(LAST_ROUTE_KEY);
    const item = ROUTES.find(item => item.route === `#/${lastRoute}`);
    navigate(canAccess(item, permissions) ? item.route : homeRoute(ROUTES, permissions) || '#/login');
  };

  const primary = primaryAction || {
    label: "Go to workspace",
    onClick: () => navigate(homeRoute(ROUTES, permissions) || '#/login'),
  };
  const secondary =
    secondaryAction === null ? null : secondaryAction || { label: "Go back", onClick: goBack };

  const quickLinks = showQuickLinks ? permittedItems(NAV_ITEMS, permissions).slice(0, 4) : [];

  return (
    <Container className={`nx-error${standalone ? " nx-error--standalone" : ""}`} aria-labelledby={titleId}>
      <div className="nx-card nx-error__card">
        <div className={`nx-error__icon nx-error__icon--${tone}`}>
          <Icon size={28} aria-hidden="true" />
        </div>
        <p className="nx-error__code">{code}</p>
        <h1 id={titleId} ref={headingRef} tabIndex={-1} className="nx-h1 nx-error__title" aria-describedby={`${titleId}-message`}>
          {title}
        </h1>
        <p className="nx-error__message" id={`${titleId}-message`}>{standalone && detail ? detail : message}</p>
        {!standalone && detail && <p className="nx-error__detail">{detail}</p>}
        <div className="nx-error__actions">
          <button
            type="button"
            className="nx-workspace__button nx-workspace__button--primary"
            onClick={primary.onClick}
          >
            {primary.label}
          </button>
          {secondary && (
            <button
              type="button"
              className="nx-workspace__button"
              onClick={secondary.onClick}
            >
              {secondary.label}
            </button>
          )}
        </div>
        {quickLinks.length > 0 && (
          <div className="nx-error__links">
            <p className="nx-small">Quick links</p>
            <ul>
              {quickLinks.map((item) => (
                <li key={item.id}>
                  <a href={item.route}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Container>
  );
}

export function NotFound() {
  return <ErrorPage code={404} showQuickLinks />;
}

export function AuthError({ code }) {
  const { role } = useAuth();
  const { navigate } = useNavigation();

  if (code === 401) {
    return (
      <ErrorPage
        code={401}
        standalone
        secondaryAction={null}
        primaryAction={{ label: "Go to Sign In", onClick: () => navigate("#/login") }}
      />
    );
  }

  return <ErrorPage code={403} detail={`You're signed in as ${role}.`} showQuickLinks />;
}

export function ServerError({ code = 500, standalone }) {
  const resolvedStandalone = standalone !== undefined ? standalone : code === 503;

  return (
    <ErrorPage
      code={code}
      standalone={resolvedStandalone}
      primaryAction={
        resolvedStandalone
          ? { label: "Reload", onClick: () => window.location.reload() }
          : undefined
      }
      secondaryAction={resolvedStandalone ? null : undefined}
    />
  );
}
