// Local click-through only. Fields can display fixture text but cannot collect credentials.
const query = new URLSearchParams(location.search);
const layout = query.get('layout');
document.body.className = ['banner', 'column', 'split'].includes(layout) ? layout : 'banner';
const main = document.querySelector('main');
const icon = id => `<svg aria-hidden="true" class="icon"><use href="#${id}"></use></svg>`;
const loginLink = `<button class="link return" data-go="login">${icon('back')}Back to login</button>`;
const back = layout === 'split' ? '' : loginLink;
const cta = (text, step) => `<button class="primary" data-go="${step}">${text}${layout === 'banner' ? icon('forward') : ''}</button>`;
const field = (label, placeholder, email = false) => `
  <div class="field">
    <span>${label}</span>
    <div class="control">
      <button class="sample" aria-label="Fill sample ${label.toLowerCase()}" data-sample="${email ? 'email' : 'password'}">
        ${icon(email ? 'mail' : 'lock')}<span>${placeholder}</span>
      </button>
      ${email ? '' : `<button class="reveal" aria-label="Show sample ${label.toLowerCase()}" aria-pressed="false">${icon('eye')}</button>`}
    </div>
  </div>`;
const emailField = field('Work email', 'name@company.com', true);
const screens = {
  request: {
    title: 'Forgot your password?',
    detail: 'Enter your work email to get a password reset link.',
    content: `<div class="fields">${emailField}${cta('Send reset link', 'inbox')}</div>${back}`,
  },
  inbox: {
    title: 'Check your inbox',
    detail: 'If this email matches a Nexus account, you’ll receive a link to reset your password.',
    content: `<p class="note">Can’t find it? Check your spam folder.</p>
      <div class="options"><button class="link" data-go="resend">Resend link</button>
      <button class="link" data-go="request">Use a different email</button></div>${back}`,
  },
  reset: {
    title: 'Create a new password',
    detail: 'Use at least 12 characters for your new password.',
    content: `<div class="fields">${field('New password', 'Enter new password')}
      ${field('Confirm password', 'Re-enter password')}${cta('Reset password', 'done')}</div>${back}`,
  },
  done: {
    title: 'Password updated',
    detail: 'You can now log in to Nexus with your new password.',
    content: cta('Back to login', 'login'),
  },
  expired: {
    title: 'This link has expired',
    detail: 'Enter your work email again to get another reset link.',
    content: `${cta('Request a new link', 'request')}${back}`,
  },
  login: {
    title: 'Welcome back',
    detail: 'Use your work account to access Nexus.',
    content: `<div class="fields">${field('Email', 'name@company.com', true)}
      ${field('Password', 'Enter your password')}${cta('Log In', 'finish')}</div>
      <button class="link return" data-go="request">Forgot password?</button>`,
  },
};

function show(step, moveFocus = false) {
  if (!Object.hasOwn(screens, step)) step = 'request';
  const screen = screens[step];
  document.title = `${screen.title} · Nexus mockup`;
  document.body.dataset.step = step;
  const topLink = layout === 'split' && !['done', 'login'].includes(step) ? loginLink : '';
  main.innerHTML = `<section>${topLink}<h1 tabindex="-1">${screen.title}</h1>
    <p class="detail">${screen.detail}</p>${screen.content}<p role="status"></p></section>`;
  if (moveFocus) main.querySelector('h1').focus({ preventScroll: true });
  if (moveFocus && window.parent !== window) {
    window.parent.postMessage({ type: 'nexus-mockup', step }, '*');
  }
}

main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const next = button.dataset.go;
  if (next === 'resend' || next === 'finish') {
    main.querySelector('[role=status]').textContent = next === 'resend'
      ? 'Preview only. No email was sent.' : 'End of preview. No account was accessed.';
    return;
  }
  if (next) return show(next, true);
  const control = button.closest('.control');
  const sample = control.querySelector('.sample');
  const toggle = control.querySelector('.reveal');
  if (button === toggle) {
    const pressed = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', String(pressed));
    toggle.innerHTML = icon(pressed ? 'hidden' : 'eye');
  }
  sample.classList.add('filled');
  sample.querySelector('span').textContent = !toggle ? 'taylor@example.test'
    : toggle.getAttribute('aria-pressed') === 'true' ? 'Sample-only-26' : '••••••••••••••';
});

show(query.get('step'));
