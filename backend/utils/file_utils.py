# file_utils.py
import os, re, json, hashlib
from pathlib import Path
from tenacity import retry, wait_exponential, stop_after_attempt

# Use relative path from backend directory
OUTDIR = Path("../output")
OUTDIR.mkdir(exist_ok=True)

def slugify(s: str, maxlen=60):
    s = s.lower()
    s = re.sub(r'\s+', '-', s)
    s = re.sub(r'[^a-z0-9\-]', '', s)
    return s[:maxlen].strip('-')

def ensure_folder(index:int, title:str):
    name = f"{index:04d}_{slugify(title)}"
    path = OUTDIR / name
    path.mkdir(parents=True, exist_ok=True)
    return path

def save_text(path, name, text):
    p = Path(path) / name
    p.write_text(text or "", encoding='utf-8')

def save_json(path, name, obj):
    p = Path(path) / name
    p.write_text(json.dumps(obj, indent=2, ensure_ascii=False), encoding='utf-8')

def hash_text(s: str):
    return hashlib.sha256((s or "").encode('utf-8')).hexdigest()

@retry(wait=wait_exponential(min=1, max=8), stop=stop_after_attempt(4))
def safe_get(session_get, url, **kwargs):
    r = session_get(url, timeout=30, **kwargs)
    r.raise_for_status()
    return r