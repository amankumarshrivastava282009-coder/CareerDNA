# CareerDNA — Groq edition

A Flask career roadmap prototype. Uses Groq GPT-OSS 20B structured output or clearly labelled local demo mode. Preserves the original dashboard and PDF extraction. This version does not use Gemini.

## Upgrade the existing project (Windows)
1. Stop the running Flask server using Ctrl+C. Back up any local edits and your private .env. Extract this ZIP and copy the **contents** of its CareerDNA folder into your existing inner CareerDNA folder (the one with app.py). Replace matching source files, not your .env. The ZIP does not contain a real .env. The old test_gemini.py, if still present, is no longer used.
2. In your active virtual environment, change the terminal to the inner folder that contains app.py. Run `python -m pip install -r requirements.txt`.
3. Create a Groq key at https://console.groq.com/keys. In your existing .env set GROQ_API_KEY to your actual key and GROQ_MODEL=openai/gpt-oss-20b. Old Gemini settings can be removed. Keep .env private. If missing, copy .env.example to .env first.
4. Run `python test_groq.py`. Then `python app.py`. Visit http://127.0.0.1:5000. Select Groq AI and consent to external processing; use fictional or anonymised resumes. Sample profile button selects demo, so switch back to Groq AI if testing live.

For a new project, first create a virtual environment with `python -m venv .venv` and activate it, or use its Python executable directly.

## Limits
Groq free-plan availability and quotas depend on account and model. Long input is capped in AI mode (resume 6,000, skills 2,000, job description 3,000 characters); token rate limits can still apply. No persistent resume storage in the application. No authentication or public deployment protections are provided. Keep local for demos. Groq-only projects do not qualify for the Gemini-specific prize. Live integration requires your own working key.
