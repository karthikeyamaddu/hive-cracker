# gemini_client.py
import os, requests, json
from dotenv import load_dotenv
from tenacity import retry, wait_exponential, stop_after_attempt
load_dotenv()

GEMINI_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-pro")
BASE = "https://generativelanguage.googleapis.com/v1"

if not GEMINI_KEY:
    raise RuntimeError("GEMINI_API_KEY not set in .env")

@retry(wait=wait_exponential(min=2, max=20), stop=stop_after_attempt(4))
def call_gemini(prompt: str, temperature: float = 0.0, max_output_tokens: int = 1200):
    """
    Call Gemini / Generative Language endpoint.
    Make sure GEMINI_MODEL matches your console.
    """
    url = f"{BASE}/models/{GEMINI_MODEL}:generate?key={GEMINI_KEY}"
    # payload follows the REST pattern used by Google GenAI
    payload = {
        "prompt": {
            "text": prompt
        },
        "temperature": temperature,
        "maxOutputTokens": max_output_tokens
    }
    headers = {"Content-Type":"application/json"}
    r = requests.post(url, json=payload, headers=headers, timeout=60)
    r.raise_for_status()
    j = r.json()
    # The exact output shape can vary. Try to extract text in a few fallbacks.
    # Common fields: j['candidates'][0]['content'] or j['output']['text']
    out = ""
    if isinstance(j, dict):
        if 'candidates' in j and len(j['candidates'])>0:
            c = j['candidates'][0]
            out = c.get('content') or c.get('output') or json.dumps(c, ensure_ascii=False)
        elif 'output' in j:
            out = j['output'].get('text') or json.dumps(j['output'], ensure_ascii=False)
        else:
            out = json.dumps(j, ensure_ascii=False)
    else:
        out = str(j)
    return out
