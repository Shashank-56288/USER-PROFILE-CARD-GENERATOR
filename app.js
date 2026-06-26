// ============================================
//  ProfileForge — Frontend App
// ============================================

let currentStep = 1;
let imageDataURL = '';

// ========== STEP NAVIGATION ==========
function goToStep(step) {
    if (step > currentStep && !validateStep(currentStep)) return;

    document.getElementById(`step-${currentStep}`).classList.remove('active');
    document.getElementById(`step-${step}`).classList.add('active');

    updateProgress(step);
    currentStep = step;

    window.scrollTo({ top: document.getElementById('form-section').offsetTop - 80, behavior: 'smooth' });
}

function updateProgress(step) {
    for (let i = 1; i <= 3; i++) {
        const el = document.getElementById(`prog-${i}`);
        el.classList.remove('active', 'done');
        if (i < step)  el.classList.add('done');
        if (i === step) el.classList.add('active');
    }
    for (let i = 1; i <= 2; i++) {
        const line = document.getElementById(`prog-line-${i}`);
        if (line) line.classList.toggle('done', i < step);
    }
}

// ========== VALIDATION ==========
function validateStep(step) {
    let valid = true;
    if (step === 1) {
        const name = document.getElementById('name').value.trim();
        const err  = document.getElementById('name-error');
        if (!name) { err.classList.add('show'); valid = false; }
        else        { err.classList.remove('show'); }
    }
    return valid;
}

// ========== BIO CHAR COUNT ==========
document.addEventListener('DOMContentLoaded', () => {
    const bio = document.getElementById('bio');
    if (bio) {
        bio.addEventListener('input', () => {
            document.getElementById('bio-count').textContent = bio.value.length;
        });
    }

    // Drag & drop
    const zone = document.getElementById('upload-zone');
    if (zone) {
        zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
        zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
        zone.addEventListener('drop', e => {
            e.preventDefault();
            zone.classList.remove('drag-over');
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) processImageFile(file);
        });
        zone.addEventListener('click', e => {
            if (e.target.classList.contains('btn-browse') || e.target.classList.contains('remove-photo')) return;
            if (!document.getElementById('preview-wrap').style.display || document.getElementById('preview-wrap').style.display === 'none') {
                document.getElementById('image-file').click();
            }
        });
    }
});

// ========== IMAGE HANDLING ==========
function handleFileSelect(input) {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
        alert('Image too large. Please use a file under 5MB.');
        input.value = '';
        return;
    }
    processImageFile(file);
}

function processImageFile(file) {
    const reader = new FileReader();
    reader.onload = e => {
        imageDataURL = e.target.result;
        showPreview(imageDataURL);
        // Clear url field
        document.getElementById('image_url').value = '';
    };
    reader.readAsDataURL(file);
}

function showPreview(src) {
    document.getElementById('image-preview').src = src;
    document.getElementById('preview-wrap').style.display  = 'block';
    document.getElementById('upload-placeholder').style.display = 'none';
}

function removePhoto() {
    imageDataURL = '';
    document.getElementById('image-file').value = '';
    document.getElementById('image-preview').src = '';
    document.getElementById('preview-wrap').style.display  = 'none';
    document.getElementById('upload-placeholder').style.display = 'block';
}

// ========== GENERATE CARD ==========
async function generateCard() {
    if (!validateStep(1)) { goToStep(1); return; }

    const btn = document.getElementById('generate-btn');
    btn.disabled = true;
    btn.innerHTML = `<svg class="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Generating…`;

    const formData = new FormData();
    formData.append('name',     document.getElementById('name').value.trim());
    formData.append('title',    document.getElementById('title').value.trim());
    formData.append('bio',      document.getElementById('bio').value.trim());
    formData.append('location', document.getElementById('location').value.trim());
    formData.append('email',    document.getElementById('email').value.trim());
    formData.append('website',  document.getElementById('website').value.trim());
    formData.append('skills',   document.getElementById('skills').value.trim());
    formData.append('twitter',  document.getElementById('twitter').value.trim());
    formData.append('linkedin', document.getElementById('linkedin').value.trim());
    formData.append('github',   document.getElementById('github').value.trim());

    // Image: file takes priority over URL
    const fileInput = document.getElementById('image-file');
    const urlInput  = document.getElementById('image_url').value.trim();

    if (fileInput.files[0]) {
        formData.append('image_file', fileInput.files[0]);
    } else if (urlInput) {
        formData.append('image_url', urlInput);
    }

    try {
        const res  = await fetch('/api/generate-card', { method: 'POST', body: formData });
        const data = await res.json();

        if (!res.ok || !data.success) throw new Error(data.error || 'Generation failed');

        populateCard(data.profile);
        document.getElementById('form-section').style.display = 'none';
        document.getElementById('result-section').style.display = 'block';
        document.getElementById('result-section').scrollIntoView({ behavior: 'smooth' });

    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> Generate My Card`;
    }
}

// ========== POPULATE CARD ==========
function populateCard(p) {
    // Avatar
    const img      = document.getElementById('card-img');
    const initials = document.getElementById('card-initials');

    if (p.image_url) {
        img.src = p.image_url;
        img.style.display = 'block';
        initials.style.display = 'none';
    } else {
        img.style.display = 'none';
        initials.textContent = p.initials || '?';
        initials.style.display = 'block';
    }

    // Text fields
    document.getElementById('card-name').textContent = p.name;

    const titleEl = document.getElementById('card-title');
    titleEl.textContent = p.title || '';
    titleEl.style.display = p.title ? 'block' : 'none';

    const locEl = document.getElementById('card-location');
    locEl.textContent = p.location || '';
    locEl.style.display = p.location ? 'block' : 'none';

    const bioEl = document.getElementById('card-bio');
    bioEl.textContent = p.bio || '';
    bioEl.style.display = p.bio ? 'block' : 'none';

    // Skills
    const skillsWrap = document.getElementById('card-skills-wrap');
    const skillsCont = document.getElementById('card-skills');
    skillsCont.innerHTML = '';
    if (p.skills && p.skills.length) {
        p.skills.forEach(s => {
            const chip = document.createElement('span');
            chip.className = 'skill-chip';
            chip.textContent = s;
            skillsCont.appendChild(chip);
        });
        skillsWrap.style.display = 'block';
    } else {
        skillsWrap.style.display = 'none';
    }

    // Links
    const linksEl = document.getElementById('card-links');
    linksEl.innerHTML = '';
    const links = [];

    if (p.email)    links.push({ href: `mailto:${p.email}`,                  icon: emailIcon(),    label: p.email });
    if (p.website)  links.push({ href: p.website,                             icon: webIcon(),      label: cleanUrl(p.website) });
    if (p.github)   links.push({ href: `https://github.com/${p.github}`,      icon: githubIcon(),   label: `@${p.github}` });
    if (p.linkedin) links.push({ href: `https://linkedin.com/in/${p.linkedin}`, icon: linkedinIcon(), label: `in/${p.linkedin}` });
    if (p.twitter)  links.push({ href: `https://twitter.com/${p.twitter}`,    icon: twitterIcon(),  label: `@${p.twitter}` });

    links.forEach(l => {
        const a = document.createElement('a');
        a.className = 'card-link';
        a.href = l.href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.innerHTML = `${l.icon} <span>${l.label}</span>`;
        linksEl.appendChild(a);
    });

    const divider = document.getElementById('card-links').previousElementSibling;
    if (!links.length) { divider.style.display = 'none'; linksEl.style.display = 'none'; }
    else               { divider.style.display = 'block'; linksEl.style.display = 'flex'; }
}

// ========== DOWNLOAD CARD ==========
function downloadCard() {
    const card = document.getElementById('profile-card');
    // Simple: open print dialog for the card
    const printContent = card.outerHTML;
    const win = window.open('', '', 'width=500,height=600');
    win.document.write(`
        <!DOCTYPE html><html><head>
        <meta charset="UTF-8">
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet">
        <style>
            body { margin: 0; background: #1e1b4b; display: flex; justify-content: center; align-items: center; min-height: 100vh; font-family: 'Plus Jakarta Sans', sans-serif; }
            ${getCardCSS()}
        </style></head><body>
        ${printContent}
        <script>window.onload=()=>{window.print();}<\/script>
        </body></html>
    `);
    win.document.close();
}

function getCardCSS() {
    return `
        * { box-sizing: border-box; margin: 0; padding: 0; }
        :root { --accent: #5B4FE8; --gold: #F5A623; --radius-full: 9999px; --trans: all 0.2s ease; --font-display: 'DM Serif Display', serif; --font-body: 'Plus Jakarta Sans', sans-serif; }
        .profile-card { width: 380px; background: linear-gradient(145deg, #1e1b4b 0%, #312e81 40%, #1e1b4b 100%); border: 1px solid rgba(255,255,255,0.12); border-radius: 28px; padding: 32px; position: relative; overflow: hidden; color: #fff; }
        .card-bg-blur { position: absolute; width: 200px; height: 200px; background: radial-gradient(circle, rgba(91,79,232,0.4) 0%, transparent 70%); top: -60px; right: -60px; border-radius: 50%; pointer-events: none; }
        .card-top { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; }
        .avatar-ring { padding: 3px; background: linear-gradient(135deg, #5B4FE8, #F5A623); border-radius: 50%; flex-shrink: 0; }
        .avatar { width: 72px; height: 72px; border-radius: 50%; background: var(--accent); display: flex; align-items: center; justify-content: center; overflow: hidden; border: 2px solid #1e1b4b; }
        .avatar img { width: 100%; height: 100%; object-fit: cover; }
        .avatar span { font-family: var(--font-display); font-size: 1.5rem; color: #fff; }
        .card-identity { flex: 1; min-width: 0; }
        .card-identity h3 { font-family: 'DM Serif Display', serif; font-size: 1.3rem; color: #fff; line-height: 1.2; margin-bottom: 3px; }
        .card-title-role { font-size: 0.8rem; font-weight: 600; color: rgba(255,255,255,0.65); margin-bottom: 4px; }
        .card-location { font-size: 0.75rem; color: rgba(255,255,255,0.45); }
        .card-bio { font-size: 0.85rem; color: rgba(255,255,255,0.7); line-height: 1.6; margin-bottom: 20px; }
        .card-skills-wrap { margin-bottom: 20px; }
        .card-skills { display: flex; flex-wrap: wrap; gap: 6px; }
        .skill-chip { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); color: rgba(255,255,255,0.85); padding: 3px 10px; border-radius: 9999px; font-size: 0.7rem; font-weight: 600; }
        .card-divider { height: 1px; background: rgba(255,255,255,0.1); margin-bottom: 16px; }
        .card-links { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
        .card-link { display: inline-flex; align-items: center; gap: 5px; font-size: 0.75rem; font-weight: 600; color: rgba(255,255,255,0.75); text-decoration: none; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12); padding: 4px 10px; border-radius: 9999px; }
        .card-footer { display: flex; align-items: center; gap: 6px; }
        .card-footer-brand { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.5px; color: rgba(255,255,255,0.35); text-transform: uppercase; }
        .card-footer-dot { color: rgba(255,255,255,0.2); }
        .card-footer-sub { font-size: 0.68rem; color: rgba(255,255,255,0.2); }
    `;
}

// ========== RESET ==========
function resetForm() {
    currentStep = 1;
    imageDataURL = '';

    ['name','title','location','email','website','bio','skills','github','linkedin','twitter','image_url']
        .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });

    removePhoto();
    document.getElementById('bio-count').textContent = '0';
    document.getElementById('name-error').classList.remove('show');

    goToStep(1);
    updateProgress(1);

    document.getElementById('result-section').style.display = 'none';
    document.getElementById('form-section').style.display  = 'block';
    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
}

// ========== ICON HELPERS ==========
function emailIcon()    { return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`; }
function webIcon()      { return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`; }
function githubIcon()   { return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>`; }
function linkedinIcon() { return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`; }
function twitterIcon()  { return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>`; }

function cleanUrl(url) {
    return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}
