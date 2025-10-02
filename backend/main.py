# main.py
import time, json, re
from services.hive_client import fetch_problems, extract_problem_text, fetch_problem_html
from services.gemini_client import call_gemini
from services.search_service import site_search
from utils.file_utils import ensure_folder, save_text, save_json
from dotenv import load_dotenv
load_dotenv()

PROMPT_TEMPLATE = """
You are a precise assistant. I will give a full programming problem; return a JSON object ONLY.

Keys:
- canonical_paraphrase: one-sentence paraphrase (<=30 words).
- tags: list of up to 6 tags, e.g. ["hashmap","two-pointers","dp"].
- difficulty_guess: "easy"|"medium"|"hard" with a one-line reason.
- search_queries: array of 3-5 short search query strings to find the same problem (for leetcode/codechef/gfg/youtube).
- example_io: the sample input/output pair if present (string) or empty string.

Problem:
---START---
{problem}
---END---
Return only the JSON.
"""

def extract_json_from_text(text):
    # find last {...} block
    m = re.search(r'(\{.*\})\s*$', text, flags=re.S)
    candidate = m.group(1) if m else text
    try:
        return json.loads(candidate)
    except Exception:
        # fallback: return raw text under 'raw'
        return {"raw": text}

def run():
    problems = fetch_problems()
    print(f"Index entries: {len(problems)}")
    for idx, item in enumerate(problems, start=1):
        title = item.get('title') or item.get('name') or f"problem-{idx}"
        url = item.get('url') or item.get('link')
        print(f"[{idx}] {title} - {url}")
        folder = ensure_folder(idx, title)
        # fetch & save
        html = fetch_problem_html(url)
        prob_text = extract_problem_text(html)
        save_text(folder, "problem.txt", prob_text)
        # ask Gemini (truncate if extremely long but Gemini Pro has large context - still be safe)
        prompt = PROMPT_TEMPLATE.format(problem=prob_text[:120000])
        gem_out = call_gemini(prompt, temperature=0.0, max_output_tokens=1200)
        parsed = extract_json_from_text(gem_out)
        meta = {"title": title, "url": url, "gemini_raw": gem_out, "parsed": parsed}
        save_json(folder, "meta.json", meta)
        # build queries
        queries = parsed.get("search_queries") or []
        if isinstance(queries, str):
            queries = [queries]
        if not queries:
            queries = [parsed.get("canonical_paraphrase") or title]
        # search per query across common sites
        sites = ["leetcode.com", "codechef.com", "geeksforgeeks.org", "hackerrank.com", "youtube.com"]
        all_results = []
        for q in queries:
            for s in sites:
                try:
                    res = site_search(s, q, count=5)
                    all_results.append({"query": q, "site": s, "res": res})
                except Exception as e:
                    print("Search error:", e)
                time.sleep(1.0)
        save_json(folder, "raw_search_results.json", all_results)
        # simple scoring: check example IO presence + tag overlap
        example = parsed.get("example_io","") or ""
        tags = [t.lower() for t in (parsed.get("tags") or [])]
        matches = []
        for group in all_results:
            site = group["site"]
            q = group["query"]
            res = group["res"]
            pages = res.get("webPages",{}).get("value",[]) if res else []
            for p in pages:
                title = p.get("name","")
                snippet = p.get("snippet","")
                url = p.get("url","")
                score = 0.0
                if example and example in (title + snippet + url):
                    score += 0.8
                overlap = sum(1 for t in tags if t in (title + snippet).lower())
                score += min(0.2, 0.05*overlap)
                matches.append({"site": site, "query": q, "title": title, "snippet": snippet, "url": url, "score": score})
        matches_sorted = sorted(matches, key=lambda x: x["score"], reverse=True)
        # write matches.txt
        lines = []
        for i,m in enumerate(matches_sorted[:30],1):
            lines.append(f"{i}) [{m['site']}] {m['title']} (score={m['score']:.3f})\n{m['url']}\n{m['snippet']}\n")
        save_text(folder, "matches.txt", "\n".join(lines))
        print(f"Saved: {folder}")
        # polite delay
        time.sleep(0.5)

if __name__ == "__main__":
    run()