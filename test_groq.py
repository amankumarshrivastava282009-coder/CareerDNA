import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()
key = os.getenv("GROQ_API_KEY", "").strip()
if not key or key == "paste_your_groq_api_key_here":
    raise SystemExit("Add your real GROQ_API_KEY to .env first.")
try:
    client = Groq(api_key=key, timeout=60, max_retries=0)
    response = client.chat.completions.create(
        model=os.getenv("GROQ_MODEL", "openai/gpt-oss-20b"),
        messages=[{"role":"user", "content":"Reply with a short greeting for CareerDNA."}],
        reasoning_effort="low", max_completion_tokens=300
    )
    print("Groq API connection successful!")
    print(response.choices[0].message.content or "(No text returned)")
except Exception as error:
    status = getattr(error, "status_code", "unknown")
    print(f"Groq test failed: {type(error).__name__}, HTTP status {status}")
    print("Check API key, model access, connection and free-plan limits.")
    raise SystemExit(1)
