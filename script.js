const events = [
  { id: 'dance', title: 'Group Dance', category: 'Cultural', day: 1, time: '10:00', venue: 'Main Stage', seats: 30 },
  { id: 'code', title: 'Code Sprint', category: 'Technical', day: 1, time: '11:30', venue: 'Lab 2', seats: 60 },
  { id: 'football', title: 'Five-a-side Football', category: 'Sports', day: 1, time: '15:00', venue: 'Ground', seats: 50 },
  { id: 'robot', title: 'Robo Race', category: 'Technical', day: 2, time: '10:30', venue: 'Workshop', seats: 24 },
  { id: 'drama', title: 'Street Play', category: 'Cultural', day: 2, time: '13:00', venue: 'Courtyard', seats: 40 },
  { id: 'music', title: 'Battle of Bands', category: 'Cultural', day: 2, time: '17:00', venue: 'Main Stage', seats: 8 }
];
const news = [
  'Registration is open for all events.',
  'Carry your college ID card on both days.',
  'Battle of Bands has only 8 places.'
];

const $ = (selector) => document.querySelector(selector);
const load = () => {
  try { return JSON.parse(localStorage.getItem('registrations')) ?? []; }
  catch { return []; }
};
let registrations = load();
const seatsLeft = ({ id, seats }) => seats - registrations.filter((r) => r.event === id).length;
// Escape user text before placing it in HTML
const safe = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const renderEvents = () => {
  const term = $('#search').value.trim().toLowerCase();
  const chosen = $('#category').value;
  const matches = events.filter(({ title, category }) =>
    title.toLowerCase().includes(term) && (chosen === 'All' || category === chosen));
  $('#eventList').innerHTML = matches.map((event) => {
    const { id, title, category, day, time, venue } = event;
    const left = seatsLeft(event);
    return `<article>
      <img src="images/${id}.svg" alt="Poster for ${title}">
      <h3>${title}</h3>
      <p>${category}, day ${day} at ${time}, ${venue}</p>
      <p>${left} places left</p>
      <button class="button" data-id="${id}" ${left ? '' : 'disabled'}>${left ? 'Register' : 'Full'}</button>
    </article>`;
  }).join('') || '<p>No events match. Try another word or category.</p>';
};

const render = () => {
  renderEvents();
  const totalLeft = events.reduce((sum, e) => sum + seatsLeft(e), 0);
  const stats = [[events.length, 'events'], [2, 'days'], [totalLeft, 'places left'], [registrations.length, 'your registrations']];
  $('#stats').innerHTML = stats.map(([n, label]) => `<li><strong>${n}</strong>${label}</li>`).join('');
  $('#myList').innerHTML = registrations.map(({ name, event }, i) =>
    `<li>${safe(name)}: ${events.find((e) => e.id === event)?.title} <button data-remove="${i}">Cancel</button></li>`
  ).join('') || '<li>Nothing yet. Pick an event above.</li>';
};

const save = () => {
  localStorage.setItem('registrations', JSON.stringify(registrations));
  render();
};

// Navigation: show one page at a time, based on the URL hash
const showPage = () => {
  const id = location.hash.slice(1) || 'home';
  document.querySelectorAll('.page').forEach((p) => p.classList.toggle('show', p.id === id));
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('active', a.hash === `#${id}`));
  $('#nav').classList.remove('open');
  $('#menu').setAttribute('aria-expanded', 'false');
  scrollTo(0, 0);
};
addEventListener('hashchange', showPage);
$('#menu').addEventListener('click', (e) =>
  e.target.setAttribute('aria-expanded', $('#nav').classList.toggle('open')));

const tick = () => {
  const ms = new Date('2027-02-18T10:00:00+05:30') - Date.now();
  const part = (unit, mod) => Math.floor(ms / unit) % mod;
  $('#countdown').textContent = ms > 0
    ? `Starts in ${part(864e5, 1000)}d ${part(36e5, 24)}h ${part(6e4, 60)}m ${part(1e3, 60)}s`
    : 'The festival has begun.';
};
setInterval(tick, 1000);

$('#search').addEventListener('input', renderEvents);
$('#category').addEventListener('change', renderEvents);
$('#eventList').addEventListener('click', ({ target }) => {
  if (!target.dataset.id) return;
  $('#event').value = target.dataset.id;
  location.hash = 'register';
});

$('#regForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
  const chosen = events.find((ev) => ev.id === data.event);
  let error = '';
  if (data.name.length < 2) error = 'Enter your full name.';
  else if (!/^\S+@\S+\.\S+$/.test(data.email)) error = 'Enter a valid email address.';
  else if (!/^\d{10}$/.test(data.phone)) error = 'Enter a 10-digit mobile number.';
  else if (registrations.some((r) => r.email === data.email && r.event === data.event)) error = 'This email is already registered for that event.';
  else if (!seatsLeft(chosen)) error = 'That event is full. Choose another.';
  $('#regMsg').textContent = error || `Registered for ${chosen.title}.`;
  if (error) return;
  registrations.push(data);
  save();
  e.target.reset();
});

$('#myList').addEventListener('click', ({ target }) => {
  if (target.dataset.remove === undefined) return;
  registrations.splice(Number(target.dataset.remove), 1);
  save();
});

$('#contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const body = `${$('#cMsg').value}\n\nFrom ${$('#cName').value}`;
  location.href = `mailto:fest@example.edu?subject=Fest query&body=${encodeURIComponent(body)}`;
});

$('#photos').addEventListener('click', ({ target }) => {
  if (target.tagName !== 'IMG') return;
  $('#bigPhoto').src = target.src;
  $('#bigPhoto').alt = target.alt;
  $('#viewer').showModal();
});

$('#event').innerHTML = events.map((e) => `<option value="${e.id}">${e.title}</option>`).join('');
$('#photos').innerHTML = events.map(({ id, title }) =>
  `<button class="photo"><img src="images/${id}.svg" alt="${title} artwork"></button>`).join('');
$('#news').innerHTML = news.map((n) => `<li>${n}</li>`).join('');
$('#timetable').innerHTML = [1, 2].map((day) => `<h3>Day ${day}</h3>` + events
  .filter((e) => e.day === day)
  .map((e) => `<div class="row"><strong>${e.time}</strong><span>${e.title}, ${e.venue}</span></div>`)
  .join('')).join('');
render();
showPage();
tick();
