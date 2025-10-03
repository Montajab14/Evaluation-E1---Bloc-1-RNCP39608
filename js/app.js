const API_URL = 'https://gabistam.github.io/Demo_API/data/projects.json';

const loader = document.getElementById('loader');
const errorEl = document.getElementById('error');
const projectsGrid = document.getElementById('projectsGrid');
const techButtonsContainer = document.getElementById('techButtons');
const clearFilterBtn = document.getElementById('clearFilter');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');

let projects = [];
let currentFilter = null;

// Utility: création d'attributs et éléments
const el = (tag, { cls = '', attrs = {}, html = '' } = {}) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  if (html) node.innerHTML = html;
  return node;
};

// Montrer loader
const showLoader = (show = true) => {
  loader.hidden = !show;
  loader.setAttribute('aria-hidden', String(!show));
};

// Fetch projects
async function loadProjects() {
  showLoader(true);
  errorEl.hidden = true;
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Erreur réseau : ${res.status}`);
    const data = await res.json();

    projects = Array.isArray(data.projects) ? data.projects : [];
    const techs = Array.isArray(data.technologies) ? data.technologies : [];

    renderFilters(techs);
    renderProjects(projects);
  } catch (err) {
    console.error(err);
    errorEl.hidden = false;
    errorEl.textContent = `Impossible de charger les projets — ${err.message}`;
    projectsGrid.innerHTML = '';
  } finally {
    showLoader(false);
  }
}

// Rendu bouttons filter
function renderFilters(techs) {
  techButtonsContainer.innerHTML = '';
  techs.forEach(tech => {
    const btn = el('button', { cls: 'tech-btn', attrs: { type: 'button', 'aria-pressed': 'false', 'data-tech': tech } });
    btn.textContent = tech;
    btn.addEventListener('click', () => {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      document.querySelectorAll('.tech-btn').forEach(b => b.setAttribute('aria-pressed', 'false'));
      if (!pressed) {
        btn.setAttribute('aria-pressed', 'true');
        currentFilter = tech;
      } else {
        currentFilter = null;
      }
      applyFilter();
    });
    techButtonsContainer.appendChild(btn);
  });

  clearFilterBtn.addEventListener('click', () => {
    currentFilter = null;
    document.querySelectorAll('.tech-btn').forEach(b => b.setAttribute('aria-pressed', 'false'));
    applyFilter();
  });
}

// Appliquer le filtre
function applyFilter() {
  const filtered = currentFilter
    ? projects.filter(p => Array.isArray(p.technologies) && p.technologies.includes(currentFilter))
    : projects;
  renderProjects(filtered);
}

// Rendu projects grid
function renderProjects(list = []) {
  projectsGrid.innerHTML = '';

  if (!list.length) {
    projectsGrid.innerHTML = `<p>Aucun projet trouvé.</p>`;
    return;
  }

  list.forEach(project => {
    const card = el('article', { cls: 'project-card', attrs: { role: 'article', 'aria-labelledby': `proj-title-${project.id}` } });

    // Image 
    const img = el('img', { cls: 'project-img', attrs: { src: project.image || 'https://via.placeholder.com/600x400?text=No+Image', alt: project.title || 'Projet' } });
    card.appendChild(img);

    const body = el('div', { cls: 'project-body' });
    const title = el('h3', { cls: 'project-title', attrs: { id: `proj-title-${project.id}` } });
    title.textContent = project.title || 'Titre du projet';
    const client = el('div', { cls: 'project-client' });
    client.textContent = project.client ? `Client: ${project.client}` : '';

    const techList = el('div', { cls: 'tech-list', attrs: { role: 'list' } });
    (project.technologies || []).slice(0, 6).forEach(t => {
      const b = el('span', { cls: 'tech-badge', attrs: { role: 'listitem' } });
      b.textContent = t;
      techList.appendChild(b);
    });

    body.appendChild(title);
    body.appendChild(client);
    body.appendChild(techList);

    const footer = el('div', { cls: 'card-footer' });
    const year = el('small', { cls: 'project-year' });
    year.textContent = project.year ? `Année ${project.year}` : '';
    const viewBtn = el('button', { cls: 'btn', attrs: { type: 'button', 'data-id': String(project.id), 'aria-label': `Voir détails du projet ${project.title}`, class: 'btn-view' } });
    viewBtn.textContent = 'Voir détails';
    viewBtn.addEventListener('click', () => openModal(project.id));
    footer.appendChild(year);
    footer.appendChild(viewBtn);

    card.appendChild(body);
    card.appendChild(footer);
    projectsGrid.appendChild(card);
  });
}

// Modal functions
function openModal(projectId) {
  const project = projects.find(p => Number(p.id) === Number(projectId));
  if (!project) return;
  modalBody.innerHTML = `
    <h2 id="modal-title">${escapeHtml(project.title || 'Projet')}</h2>
    <p class="project-client">${escapeHtml(project.client || '')} — <strong>${escapeHtml(project.category || '')}</strong></p>
    <img src="${project.image || 'https://via.placeholder.com/900x400?text=No+Image'}" alt="${escapeHtml(project.title || 'Image projet')}" />
    <p>${escapeHtml(project.description || 'Pas de description fournie.')}</p>
    <h3>Fonctionnalités</h3>
    <ul>
      ${(project.features || []).map(f => `<li>${escapeHtml(f)}</li>`).join('') || '<li>Aucune listée</li>'}
    </ul>
    <p><strong>Durée :</strong> ${escapeHtml(project.duration || 'N/A')} — <strong>Année :</strong> ${escapeHtml(String(project.year || 'N/A'))}</p>
    <p><a href="${escapeHtml(project.url || '#')}" target="_blank" rel="noopener noreferrer">Visiter le site (simulé)</a></p>
  `;

  // Montrer modal
  modal.setAttribute('aria-hidden', 'false');
  modal.style.display = 'flex';

  const closeBtn = modal.querySelector('.modal-close');
  closeBtn.focus();
}

// Fermé modal
function closeModal() {
  modal.setAttribute('aria-hidden', 'true');
  modal.style.display = 'none';
  modalBody.innerHTML = '';
}

// Cliquer outside ou close button
modal.addEventListener('click', (e) => {
  const action = e.target.dataset.action;
  if (action === 'close') closeModal();
  if (e.target.classList.contains('modal-close')) closeModal();
});

// Keyboard: Esc pour fermer modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
    closeModal();
  }
});

// Simple HTML pour eviter injection lors de l'utilisation des templates Simple HTML
function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();
  document.getElementById('year2')?.textContent && (document.getElementById('year2').textContent = new Date().getFullYear());

  loadProjects();
});
