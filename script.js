const $ = id => document.getElementById(id);
const form = $('careerForm');
let last = null;
function text(tag, value, cls) {
    const e = document.createElement(tag);
    e.textContent = String(value ?? '');
    if (cls) e.className = cls;
    return e;
}
function list(id, values, tag = 'li') {
    $(id).replaceChildren();
    if (!values.length) $(id).append(text(tag, 'None identified.'));
    for (const value of values) $(id).append(text(tag, value, tag === 'span' ? 'chip' : ''));
}
function updateMode() {
    const live = $('mode').value === 'groq';
    $('consentWrap').hidden = !live;
    $('consent').required = live;
}
$('mode').addEventListener('change', updateMode);
updateMode();
$('resume').addEventListener('change', () => {
    $('filename').textContent = $('resume').files[0]?.name || 'Text-based PDF, up to 10 pages';
});
$('sample').addEventListener('click', () => {
    $('resume').value = '';
    $('filename').textContent = 'Text-based PDF, up to 10 pages';
    $('skills').value = 'Python, HTML, CSS, JavaScript, Git';
    $('career').value = 'AI/ML Engineer';
    $('months').value = '6'; $('hours').value = '10'; $('job').value = '';
    $('mode').value = 'demo'; updateMode();
    $('skills').focus();
});
function render(result, mode) {
    $('resultMode').textContent = mode === 'groq' ? 'LIVE GROQ ANALYSIS' : 'DEMO · RULE-BASED SAMPLE';
    $('summary').textContent = result.summary;
    $('basis').textContent = result.basis;
    $('score').textContent = result.coverage === null ? '—' : result.coverage + '%';
    $('ring').style.setProperty('--score', (result.coverage ?? 0) + '%');
    list('matched', result.matched_skills, 'span'); list('missing', result.missing_skills, 'span');
    $('roadmap').replaceChildren();
    for (const m of result.roadmap) {
        const article = text('article', '', 'panel month');
        const body = document.createElement('div');
        body.append(text('h3', m.title), text('p', m.topics.join(' · ')), text('p', 'Deliverable: ' + m.deliverable));
        article.append(text('div', 'MONTH ' + String(m.month).padStart(2,'0'), 'month-number'), body);
        $('roadmap').append(article);
    }
    $('projects').replaceChildren();
    for (const p of result.projects) {
        const article = text('article', '', 'panel');
        article.append(text('h3',p.title),text('p',p.description),text('small',p.tools.join(' · ')));
        $('projects').append(article);
    }
    list('interview',result.interview_topics); list('tips',result.resume_tips); list('resources',result.resources);
    $('results').hidden = false;
    $('results').scrollIntoView({behavior:'smooth'});
}
form.addEventListener('submit', async event => {
    event.preventDefault();
    $('status').className = '';
    if (!$('skills').value.trim() && !$('resume').files.length) {
        $('status').textContent = 'Enter skills or upload a resume first.'; $('status').className = 'error'; return;
    }
    if ($('resume').files[0]?.size > 4 * 1024 * 1024) {
        $('status').textContent = 'Use a PDF smaller than 4 MB.'; $('status').className = 'error'; return;
    }
    $('generate').disabled = true; $('results').hidden = true; last = null;
    $('generate').textContent = 'Generating your roadmap…'; $('status').textContent = 'Processing your profile…';
    try {
        const response = await fetch('/api/roadmap', {method:'POST',body:new FormData(form)});
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Request failed.');
        render(data.result,data.mode);
        last = data;
        $('status').textContent = 'Roadmap generated successfully.';
    } catch (error) {
        $('status').className = 'error'; $('status').textContent = error.message || 'Unable to connect to the server.';
    } finally {
        $('generate').disabled = false; $('generate').textContent = 'Generate my roadmap ✳';
    }
});
$('download').addEventListener('click', () => {
    if (!last) return;
    const r = last.result;
    const lines = ['CareerDNA — Career roadmap', `Mode: ${last.mode}`,r.summary,`Skill coverage: ${r.coverage ?? 'N/A'}${r.coverage === null ? '' : '%'}`,r.basis,'Matched: '+r.matched_skills.join(', '),'To learn or demonstrate: '+r.missing_skills.join(', '),'', ...r.roadmap.map(m=>`Month ${m.month}: ${m.title}\n${m.topics.join(', ')}\nDeliverable: ${m.deliverable}\n`),'PROJECTS',...r.projects.map(p=>`${p.title}: ${p.description}\nTools: ${p.tools.join(', ')}`),'INTERVIEW',...r.interview_topics,'RESUME',...r.resume_tips,'RESOURCES',...r.resources];
    const url = URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a'); a.href=url; a.download='CareerDNA-roadmap.txt'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
});
