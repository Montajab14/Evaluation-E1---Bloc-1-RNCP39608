const form = document.getElementById('contactForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('message');

const errName = document.getElementById('error-name');
const errEmail = document.getElementById('error-email');
const errMessage = document.getElementById('error-message');
const formStatus = document.getElementById('formStatus');

// Requis pour validation email
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function showError(el, msg) {
  el.textContent = msg;
}
function clearErrors() {
  errName.textContent = '';
  errEmail.textContent = '';
  errMessage.textContent = '';
  formStatus.textContent = '';
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  clearErrors();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const msg = messageInput.value.trim();

  let valid = true;

  if (!name) {
    showError(errName, 'Le nom est requis.');
    valid = false;
  }
  if (!email) {
    showError(errEmail, 'L’email est requis.');
    valid = false;
  } else if (!emailRe.test(email)) {
    showError(errEmail, 'Le format de l’email est invalide.');
    valid = false;
  }
  if (!msg) {
    showError(errMessage, 'Le message est requis.');
    valid = false;
  }

  if (!valid) {
    formStatus.textContent = 'Veuillez corriger les erreurs ci-dessus.';
    formStatus.style.color = 'crimson';
    return;
  }

  // Simuler un envoi réussi (sans retour)
  formStatus.style.color = '';
  formStatus.textContent = 'Message envoyé — merci ! (simulation)';

  form.reset();
});
