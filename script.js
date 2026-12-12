const projects = [
    { name: 'BASIR', category: 'COMPUTER VISION / ACCESSIBILITY', description: 'An accessible visual question answering system designed to help people with visual impairments understand images by asking questions in natural language.', tech: ['Python', 'FastAPI', 'VQA', 'Accessibility'], repo: 'Visual-Question-Answering', role: 'Model evaluation and design of the orb interface.' },
    { name: 'Tabayyann', category: 'ARABIC AI / RAG', description: 'An Arabic question-answering system that retrieves evidence from an approved Islamic knowledge base before generating answers, with citations and safeguards against unsupported responses.', tech: ['Python', 'RAG', 'FastAPI'], repo: 'Tabayyann', role: 'Backend development and collection and integration of source material from Ibn Uthaimeen’s books.' },
    { name: 'SafeHeal Cloud', category: 'AI / CYBERSECURITY', description: 'A hackathon prototype for reviewing Dockerfile configurations and security logs, explaining findings and suggesting changes for independent static review. Its public analysis is simulated.', tech: ['Python', 'FastAPI', 'Docker', 'AI', 'Static analysis'], repo: 'SafeHeal-Cloud', role: 'Backend development using Python and FastAPI, including API integration. Presented as a team project at Nebius × NVIDIA and CyberNext.' },
    { name: 'BASMAH', category: 'DATABASE DESIGN / SQL', description: 'A database system for organizing sources, claims, evidence, reviews and version history, helping users keep track of the evidence behind their work.', tech: ['MySQL', 'SQL', 'Database design'], repo: 'BASMAH', role: 'Database design and frontend development.' },
    { name: 'Spell Checker', category: 'DATA STRUCTURES / ALGORITHMS', description: 'A Python desktop application that uses a Trie for word lookup and generates suggestions for spelling corrections.', tech: ['Python', 'Trie', 'Tkinter'], repo: 'Spell-Checker', role: 'Full application programming, including the Trie-based spelling checker and desktop interface.' }
];
const byId = id => document.getElementById(id);
const dialog = byId('project-dialog');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let selected = -1, paused = reduce.matches;
const stars = [];
projects.forEach((p, i) => {
    const star = document.createElement('button');
    star.className = 'star';
    star.type = 'button';
    star.setAttribute('aria-label', 'Explore ' + p.name);
    star.setAttribute('aria-haspopup', 'dialog');
    const label = document.createElement('span');
    label.textContent = p.name;
    star.append(label);
    byId('star-layer').append(star);
    stars.push(star);
    const index = document.createElement('button');
    index.type = 'button';
    index.textContent = p.name;
    byId('index').append(index);
    index.setAttribute('aria-haspopup', 'dialog');
    for (const button of [star, index])
        button.addEventListener('click', () => openProject(i));
    const article = document.createElement('article'), title = document.createElement('h3'), desc = document.createElement('p'), link = document.createElement('a');
    title.textContent = p.name;
    desc.textContent = p.description;
    link.href = 'https://github.com/ywnu/' + p.repo;
    link.textContent = link.href;
    article.append(title, desc);
    if (p.role) {
        const role = document.createElement('p');
        role.textContent = 'My contribution: ' + p.role;
        article.append(role);
    }
    article.append(link);
    byId('print-projects').append(article);
});
function openProject(i) {
    selected = i;
    const project = projects[i];
    byId('number').textContent = `PROJECT 0${i + 1} / 05`;
    byId('category').textContent = project.category;
    byId('name').textContent = project.name;
    byId('description').textContent = project.description;
    byId('role-block').hidden = !project.role;
    byId('role').textContent = project.role || '';
    const tags = byId('tags');
    tags.replaceChildren();
    for (const tech of project.tech) {
        const label = document.createElement('span');
        label.textContent = tech;
        tags.append(label);
    }
    byId('repository').href = 'https://github.com/ywnu/' + project.repo;
    updateStatus();
    if (!dialog.open) dialog.showModal();
}

function updateStatus() {
    if (paused) {
        byId('status').textContent = 'Motion paused';
    } else if (selected >= 0) {
        byId('status').textContent = 'Focus mode · slow orbit';
    } else {
        byId('status').textContent = 'In orbit · 05 projects';
    }
    byId('motion').textContent = paused ? 'Play motion' : 'Pause motion';
    byId('motion').setAttribute('aria-pressed', String(paused));
}

dialog.addEventListener('close', () => { selected = -1; updateStatus(); });
byId('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) {
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        dialog.close();
} });
byId('motion').addEventListener('click', () => { paused = !paused; updateStatus(); });
byId('print').addEventListener('click', () => window.print());
reduce.addEventListener('change', e => { paused = e.matches; updateStatus(); });
updateStatus();
// Decorative click/tap particles; never intercept controls or keyboard input.
(function initClickStardust() {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const layer = document.createElement('div');
    layer.className = 'click-stardust';
    layer.setAttribute('aria-hidden', 'true');
    const hasPopover = typeof layer.showPopover === 'function';
    const palette = ['#fff8ff', '#e7dceb', '#c9a9ec', '#b1a0d9'];
    let cleanupTimer;
    function clear() { layer.replaceChildren(); if (hasPopover && layer.matches(':popover-open'))
        layer.hidePopover(); layer.remove(); }
    function scatter(x, y) {
        if (motion.matches)
            return;
        const modal = document.querySelector('dialog[open]');
        // A manual, pointer-transparent popover sits above the modal too.
        if (hasPopover) {
            layer.setAttribute('popover', 'manual');
            if (layer.matches(':popover-open'))
                layer.hidePopover();
            if (!layer.isConnected)
                document.body.append(layer);
            try {
                layer.showPopover();
            }
            catch (e) {
                layer.removeAttribute('popover');
                (modal || document.body).append(layer);
            }
        }
        else {
            (modal || document.body).append(layer);
        }
        while (layer.childElementCount > 80)
            layer.firstElementChild.remove();
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('span');
            const star = i < 5;
            particle.className = 'particle' + (star ? ' sparkle' : '');
            const angle = (i / 12) * Math.PI * 2 + (Math.random() - .5) * .55;
            const distance = 22 + Math.random() * 49;
            const duration = 480 + Math.random() * 240;
            const props = { x: x + 'px', y: y + 'px', dx: Math.cos(angle) * distance + 'px', dy: Math.sin(angle) * distance + 'px', size: (star ? 7 + Math.random() * 7 : 2 + Math.random() * 3) + 'px', spin: (Math.random() * 160 - 80) + 'deg', duration: duration + 'ms', color: palette[i % palette.length] };
            Object.entries(props).forEach(([key, value]) => particle.style.setProperty('--' + key, value));
            particle.addEventListener('animationend', () => particle.remove(), { once: true });
            fragment.append(particle);
        }
        layer.append(fragment);
        clearTimeout(cleanupTimer);
        cleanupTimer = setTimeout(clear, 850);
    }
    document.addEventListener('click', event => {
        if (event.detail === 0 || event.button !== 0 || motion.matches)
            return;
        const { clientX: x, clientY: y } = event;
        requestAnimationFrame(() => scatter(x, y));
    }, { passive: true });
    document.addEventListener('stardust:feedback-sent', () => {
        const rect = document.getElementById('form-status').getBoundingClientRect();
        scatter(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
    motion.addEventListener('change', () => { if (motion.matches) {
        clearTimeout(cleanupTimer);
        clear();
    } });
})();
