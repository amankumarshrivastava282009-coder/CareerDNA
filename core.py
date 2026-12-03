"""CareerDNA: transparent skill coverage and local sample analysis."""
import re

ROLES = {
    'Full Stack Developer': ['HTML','CSS','JavaScript','React','Node.js','SQL','Git','REST APIs'],
    'AI/ML Engineer': ['Python','SQL','Statistics','NumPy','Pandas','Machine Learning','PyTorch','Git'],
    'Data Analyst': ['Excel','SQL','Python','Statistics','Pandas','Data Visualization','Power BI'],
    'Cloud Engineer': ['Linux','Networking','AWS','Python','Git','Docker','Terraform','CI/CD'],
    'Cybersecurity Analyst': ['Linux','Networking','Python','Security Fundamentals','Wireshark','SIEM','Incident Response'],
    'Software Developer': ['Python','Data Structures','Algorithms','Git','SQL','Testing','REST APIs'],
}


def tidy(data):
    """Normalize returned analysis and compute coverage, never a hiring probability."""
    def clean(values):
        if not isinstance(values, list):
            raise ValueError('Expected a list of skills')
        unique = {}
        for value in values:
            if isinstance(value, str) and value.strip():
                unique.setdefault(value.strip().casefold(), value.strip())
        return list(unique.values())[:40]
    matched = clean(data['matched_skills'])
    known = {x.casefold() for x in matched}
    missing = [x for x in clean(data['missing_skills']) if x.casefold() not in known]
    total = len(matched) + len(missing)
    data.update(matched_skills=matched, missing_skills=missing,
                coverage=round(100 * len(matched) / total) if total else None)
    return data


def demo_analysis(skills, resume, career, months, hours, job):
    required = ROLES.get(career, ROLES['Software Developer'])
    source = skills + '\n' + resume
    matched = [s for s in required if re.search(r'(?<![\w])' + re.escape(s) + r'(?![\w])', source, re.I)]
    missing = [s for s in required if s not in matched]
    stages = []
    for i in range(months):
        start, end = i * len(missing) // months, (i+1) * len(missing) // months
        topics = missing[start:end]
        title = 'Study ' + ', '.join(topics) if topics else 'Practice and consolidate'
        stages.append({'month': i+1, 'title': title, 'topics': topics or ['Review existing skills', 'Practice exercises'],
                       'deliverable': 'Build or improve a small portfolio component and document your learning.'})
    return tidy({'summary': f'Sample plan for {career}. Study about {hours} hours per week. This is a rule-based preview, not a Groq response.',
                 'basis': 'Built-in sample role checklist. Job description is not interpreted in demo mode.',
                 'matched_skills': matched, 'missing_skills': missing, 'roadmap': stages,
                 'projects': [{'title':'Skill practice lab','description':'Build a small example demonstrating a missing skill.','tools':missing[:3] or required[:3]},
                              {'title':'Portfolio capstone','description':f'Build a documented project related to {career}.','tools':required[:4]}],
                 'interview_topics': required[:5], 'resume_tips':['Describe measurable outcomes from projects.', 'Include a GitHub link and list skills you can demonstrate.'],
                 'resources':['Official documentation for your target technologies', 'Practice exercises and small projects']})
