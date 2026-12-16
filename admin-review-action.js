
import {
  adminReviewPanel
} from './admin-review-panel.js';

export function createReviewAction({
  root,
  api,
  valid,
  item,
  open,
  close
}) {
  const button = document.createElement('button');

  button.type = 'button';
  button.textContent = 'Andacht überprüfen';
  button.style.color = '#c9a76a';

  button.onclick = () => {
    if (!valid()) return;

    open();

    adminReviewPanel({
      root,
      api,
      valid: () =>
        root.isConnected &&
        validAccount(),
      item,
      close
    });
  };

  function validAccount() {
    return api.auth.currentUser?.emailVerified
      === true && valid();
  }

  return button;
}
