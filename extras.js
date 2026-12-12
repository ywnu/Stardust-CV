// Optional theme, independent of the original 3D renderer.
(function initTheme() {
    const root = document.documentElement, button = document.getElementById('theme-toggle');
    function apply(day) { root.dataset.theme = day ? 'day' : 'night'; button.setAttribute('aria-pressed', String(day)); button.setAttribute('aria-label', day ? 'Switch to night mode' : 'Switch to day mode'); document.getElementById('theme-text').textContent = day ? 'Night' : 'Day'; }
    let day = false;
    try {
        day = localStorage.getItem('stardust-theme') === 'day';
    }
    catch (e) { }
    apply(day);
    button.addEventListener('click', () => { day = root.dataset.theme !== 'day'; apply(day); try {
        localStorage.setItem('stardust-theme', day ? 'day' : 'night');
    }
    catch (e) { } });
})();
// Lumi is a small, local, scripted mascot, not a chatbot or data collector.
(function initLumi() {
    const lumi = document.getElementById('lumi'), button = document.getElementById('lumi-button'), bubble = document.getElementById('lumi-bubble'), message = document.getElementById('lumi-message'), link = document.getElementById('lumi-link'), eyes = lumi.querySelector('.lumi-eyes');
    let current = 'about', clicks = 0, timer, pinned = false;
    const lines = { about: ['Hi, explorer! I’m Lumi, your little space guide.', '#projects', 'Explore the universe'], projects: ['Five stars, five projects. Pick one to discover its story!', '#projects', 'Find a project'], education: ['Every great explorer starts somewhere. Meet the skills behind this universe!', '#education', 'See the skills'], certifications: ['Every certificate is another little milestone!', '#certifications', 'Explore the certificates'], activities: ['Look at this constellation of challenges and new adventures!', '#activities', 'See the journey'], contact: ['Don’t leave without saying hello!', '#feedback', 'Leave a message'], feedback: ['A little note can travel a long way through space. ✦', '#feedback', 'Write your message'] };
    function show(line = lines[current]) { message.textContent = line[0]; link.href = line[1]; document.getElementById('lumi-link-text').textContent = line[2]; bubble.hidden = false; button.setAttribute('aria-expanded', 'true'); }
    function close() { pinned = false; bubble.hidden = true; button.setAttribute('aria-expanded', 'false'); }
    lumi.hidden = false;
    button.addEventListener('click', () => { if (!bubble.hidden) {
        close();
        return;
    } clicks++; show(); if (clicks % 3 === 0) {
        lumi.classList.add('celebrate');
        clearTimeout(timer);
        timer = setTimeout(() => lumi.classList.remove('celebrate'), 1400);
    } });
    document.getElementById('lumi-close').addEventListener('click', () => { close(); button.focus(); });
    link.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !bubble.hidden)
        close(); });
    document.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || reduce.matches)
        return; const r = button.getBoundingClientRect(); const x = Math.max(-2.5, Math.min(2.5, (e.clientX - (r.left + r.width / 2)) / 65)), y = Math.max(-2, Math.min(2, (e.clientY - (r.top + r.height / 2)) / 65)); eyes.setAttribute('transform', `translate(${x} ${y})`); }, { passive: true });
    const sections = [...document.querySelectorAll('main>section')];
    let scheduled = false;
    function locate() { const middle = innerHeight * .4; const found = sections.find(el => { const r = el.getBoundingClientRect(); return r.top <= middle && r.bottom > middle; }); if (found && found.id !== current && lines[found.id]) {
        current = found.id;
        if (!bubble.hidden && !pinned)
            show();
    } scheduled = false; }
    window.addEventListener('scroll', () => { if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(locate);
    } }, { passive: true });
    locate();
    document.addEventListener('stardust:feedback-sent', () => {
        pinned = true;
        show(['Your message has reached my universe! Thank you for the little stardust. ✦', '#contact', 'Back to contact']);
        lumi.classList.add('celebrate');
        clearTimeout(timer);
        timer = setTimeout(() => lumi.classList.remove('celebrate'), 1400);
    });
    const projectDialog = document.getElementById('project-dialog');
    projectDialog.addEventListener('close', () => { if (!bubble.hidden && !pinned)
        show(['You’ve discovered a new star! Ready for another?', '#projects', 'Explore more']); });
    document.getElementById('secret-star').addEventListener('click', () => { pinned = true; show(['You found my secret star! A little extra stardust for you. ✦', '#projects', 'Back to the stars']); lumi.classList.add('celebrate'); clearTimeout(timer); timer = setTimeout(() => lumi.classList.remove('celebrate'), 1400); });
})();
// Reveal the constellation as it enters the viewport, leaving text visible at all times.
(function initConstellation() { const nodes = document.querySelectorAll('.journey-node'); if (!('IntersectionObserver' in window) || reduce.matches) {
    nodes.forEach(n => n.classList.add('lit'));
    return;
} const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) {
    entry.target.classList.add('lit');
    observer.unobserve(entry.target);
} }), { threshold: .35 }); nodes.forEach(n => observer.observe(n)); })();
// Send feedback in the background without leaving the portfolio.
(function initFeedback() {
    const form = document.getElementById('feedback-form');
    const status = document.getElementById('form-status');
    const send = form.querySelector('[type="submit"]');
    const originalLabel = send.innerHTML;
    let sending = false;

    function setStatus(message, state) {
        status.textContent = message;
        status.dataset.state = state;
    }

    function draft() {
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        const subject = 'Stardust portfolio — ' + data.get('topic');
        const body = 'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') +
            '\nTopic: ' + data.get('topic') + '\n\n' + data.get('message');
        window.location.href = 'mailto:deemalmanea060@gmail.com?subject=' +
            encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        setStatus('An email draft can be opened in your email app. It is not sent automatically.', 'info');
    }

    if (location.protocol === 'file:') {
        setStatus('Local preview: use the email draft option to send a message.', 'info');
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (sending || !form.reportValidity()) return;
        if (location.protocol === 'file:') {
            setStatus('Direct delivery requires the published website. Use the email draft option below.', 'info');
            return;
        }

        const data = Object.fromEntries(new FormData(form));
        data._url = location.origin + location.pathname;
        if (data._honey) {
            setStatus('Please check your form and try again.', 'error');
            return;
        }
        sending = true;
        send.disabled = true;
        send.textContent = 'Sending your stardust…';
        form.setAttribute('aria-busy', 'true');
        setStatus('Sending your message…', 'info');
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        try {
            const endpoint = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
                body: JSON.stringify(data),
                signal: controller.signal,
                redirect: 'error'
            });
            const result = await response.json();
            const message = String(result.message || '');
            if (/activat|confirm your|verify your|check your email/i.test(message)) {
                setStatus('The contact form is awaiting email activation. Your message has not been confirmed as delivered.', 'error');
                return;
            }
            if (!response.ok || (result.success !== true && result.success !== 'true')) {
                setStatus('Your message could not be confirmed. Please try again or use the email option below.', 'error');
                return;
            }
            form.reset();
            setStatus('✦ Thank you! Your message has reached my universe.', 'success');
            document.dispatchEvent(new CustomEvent('stardust:feedback-sent'));
        } catch (error) {
            setStatus('Delivery could not be confirmed. Your message is still here; please try again or use the email option.', 'error');
        } finally {
            clearTimeout(timer);
            sending = false;
            send.disabled = false;
            send.innerHTML = originalLabel;
            form.removeAttribute('aria-busy');
        }
    });
    document.getElementById('email-draft').addEventListener('click', draft);
})();
(function initCertificates() { const dialog = document.getElementById('certificate-dialog'), image = document.getElementById('certificate-image'), title = document.getElementById('certificate-title'); document.querySelectorAll('[data-cert-image]').forEach(button => button.addEventListener('click', () => { title.textContent = button.closest('article').querySelector('h4').textContent; image.alt = title.textContent + ' certificate'; image.src = button.dataset.certImage; dialog.showModal(); })); dialog.querySelector('.cert-close').addEventListener('click', () => dialog.close()); dialog.addEventListener('click', e => { if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
} }); })();

// Keep the real select for form submission and for browsers without JavaScript.
(function initTopicPicker() {
    const select = document.getElementById('feedback-project');
    const picker = select.parentElement;
    const trigger = document.createElement('button');
    const text = document.createElement('span');
    const arrow = document.createElement('span');
    const menu = document.createElement('div');
    trigger.type = 'button';
    trigger.id = 'topic-trigger';
    trigger.className = 'topic-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'topic-menu');
    trigger.setAttribute('aria-labelledby', 'topic-label topic-value');
    text.id = 'topic-value';
    arrow.className = 'topic-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    trigger.append(text, arrow);
    menu.id = 'topic-menu';
    menu.className = 'topic-menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-labelledby', 'topic-label');
    menu.hidden = true;
    const options = Array.from(select.options, (option, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'topic-option';
        button.setAttribute('role', 'option');
        button.tabIndex = -1;
        button.textContent = option.textContent;
        button.addEventListener('click', () => choose(i));
        menu.append(button);
        return button;
    });
    function update() {
        text.textContent = select.options[select.selectedIndex].textContent;
        options.forEach((option, i) => option.setAttribute('aria-selected', String(i === select.selectedIndex)));
    }
    function open(index = select.selectedIndex) {
        menu.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        const rect = trigger.getBoundingClientRect();
        menu.classList.toggle('above', innerHeight - rect.bottom < menu.offsetHeight + 12 && rect.top > innerHeight - rect.bottom);
        options[index].focus({preventScroll: true});
        options[index].scrollIntoView({block: 'nearest'});
    }
    function close(returnFocus = false) {
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        if (returnFocus) trigger.focus({preventScroll: true});
    }
    function choose(index) {
        select.selectedIndex = index;
        select.dispatchEvent(new Event('change', {bubbles: true}));
        close(true);
    }
    trigger.addEventListener('click', () => menu.hidden ? open() : close(true));
    trigger.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            open();
        }
    });
    menu.addEventListener('keydown', event => {
        const index = options.indexOf(document.activeElement);
        let next = index;
        if (event.key === 'ArrowDown') next = (index + 1) % options.length;
        else if (event.key === 'ArrowUp') next = (index + options.length - 1) % options.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = options.length - 1;
        else if (event.key === 'Escape') {
            event.preventDefault();
            close(true);
            return;
        } else if (event.key === 'Tab') {
            close(true);
            return;
        } else return;
        event.preventDefault();
        options[next].focus();
    });
    document.addEventListener('pointerdown', event => {
        if (!menu.hidden && !picker.contains(event.target)) close();
    });
    picker.addEventListener('focusout', event => {
        if (!picker.contains(event.relatedTarget)) close();
    });
    select.addEventListener('change', update);
    select.form.addEventListener('reset', () => requestAnimationFrame(update));
    picker.append(trigger, menu);
    document.getElementById('topic-label').htmlFor = trigger.id;
    select.hidden = true;
    update();
})();
