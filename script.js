// ===== Dark mode =====
const themeBtn = document.getElementById('theme-toggle');
themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

// ===== Projects =====
const projects = [
  { title: 'My first page',     text: 'Pure HTML, no styles.',      tag: 'html' },
  { title: 'Café landing page', text: 'Flexbox and Grid layout.',   tag: 'css' },
  { title: 'Personal site',     text: 'Dark mode, live on GitHub.', tag: 'js' },
  { title: 'Weather notes',     text: 'A small page about my city.', tag: 'html' },
];

const list = document.querySelector('.cards');

function showProjects(items) {
  list.innerHTML = items.map(p => `
    <article class="card">
      <h3>${p.title}</h3>
      <p>${p.text}</p>
      <span class="tag">${p.tag}</span>
    </article>`).join('');
}

showProjects(projects);

const buttons = document.querySelectorAll('.filters button');

buttons.forEach(button => {
  button.addEventListener('click', () => {
    buttons.forEach(b => b.classList.remove('active'));
    button.classList.add('active');

    const tag = button.dataset.tag;
    const result = tag === 'all'
      ? projects
      : projects.filter(p => p.tag === tag);
    showProjects(result);
  });
});

// ===== Contact form =====
const form = document.querySelector('#contact-form');
const note = document.querySelector('#form-note');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const text = form.message.value.trim();
  if (text.length < 10) {
    note.textContent = 'Please write at least 10 characters.';
    return;
  }

  note.textContent = 'Sending…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      note.textContent = 'Thanks! I will reply soon.';
      form.reset();
    } else {
      note.textContent = 'Something went wrong. Try again.';
    }
  } catch {
    note.textContent = 'Something went wrong. Try again.';
  }
});
