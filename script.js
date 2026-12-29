/*
  QUICK CUSTOMISATION
  -------------------
  Change the sample couple names, date, and venue text in index.html.
  Update WEDDING_DATE below to match the date/time shown on the page.
*/
const WEDDING_DATE = new Date('2027-06-20T16:30:00+05:30');

const openingScreen = document.getElementById('opening-screen');
const invitation = document.getElementById('invitation');
const openButtons = [document.getElementById('open-invitation'), document.getElementById('open-hint')];
const rsvpDialog = document.getElementById('rsvp-dialog');
const lightbox = document.getElementById('lightbox');
const toast = document.getElementById('toast');
let toastTimer;

function openLetter() {
  if (openingScreen.classList.contains('is-opening')) return;
  openingScreen.classList.add('is-opening');
  window.setTimeout(() => {
    openingScreen.classList.add('is-hidden');
    invitation.classList.add('is-visible');
    invitation.setAttribute('aria-hidden', 'false');
    document.body.classList.remove('locked');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 1450);
}

openButtons.forEach((button) => button.addEventListener('click', openLetter));

// Scroll progress indicator
const progressBar = document.getElementById('progress-bar');
function updateProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);

// Countdown
const countdownEls = {
  days: document.getElementById('days'),
  hours: document.getElementById('hours'),
  minutes: document.getElementById('minutes'),
  seconds: document.getElementById('seconds'),
};
const pad = (number) => String(number).padStart(2, '0');
function updateCountdown() {
  const difference = WEDDING_DATE.getTime() - Date.now();
  if (difference <= 0) {
    countdownEls.days.textContent = '00';
    countdownEls.hours.textContent = '00';
    countdownEls.minutes.textContent = '00';
    countdownEls.seconds.textContent = '00';
    document.querySelector('.countdown-note').textContent = 'Today is the day. Let the celebrations begin!';
    return;
  }
  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);
  const seconds = Math.floor((difference % 60000) / 1000);
  countdownEls.days.textContent = String(days).padStart(3, '0');
  countdownEls.hours.textContent = pad(hours);
  countdownEls.minutes.textContent = pad(minutes);
  countdownEls.seconds.textContent = pad(seconds);
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

// RSVP dialog and local demo storage
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 4200);
}

document.getElementById('rsvp-open').addEventListener('click', () => rsvpDialog.showModal());
document.getElementById('rsvp-close').addEventListener('click', () => rsvpDialog.close());
rsvpDialog.addEventListener('click', (event) => {
  if (event.target === rsvpDialog) rsvpDialog.close();
});

document.getElementById('rsvp-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const response = {
    name: String(form.get('name')).trim(),
    guests: String(form.get('guests')),
    attendance: String(form.get('attendance')),
    message: String(form.get('message')).trim(),
    submittedAt: new Date().toISOString(),
  };
  if (!response.name) return;

  try {
    const saved = JSON.parse(localStorage.getItem('wedding-rsvps') || '[]');
    saved.push(response);
    localStorage.setItem('wedding-rsvps', JSON.stringify(saved));
    rsvpDialog.close();
    event.currentTarget.reset();
    showToast(`Thank you, ${response.name}! Your demo RSVP has been saved on this device.`);
  } catch (error) {
    showToast('Your browser could not save this demo RSVP. Please try again.');
  }
});

// Gallery lightbox
const lightboxImage = document.getElementById('lightbox-image');
document.querySelectorAll('.gallery-photo').forEach((button) => {
  button.addEventListener('click', () => {
    lightboxImage.src = button.dataset.full;
    lightbox.showModal();
  });
});
document.getElementById('lightbox-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (rsvpDialog.open) rsvpDialog.close();
    if (lightbox.open) lightbox.close();
  }
});
