import os
import requests

BASE_URL = "https://hive.smartinterviews.in"
TOKEN = os.getenv("HIVE_AUTH_TOKEN")  # Set in environment: export HIVE_AUTH_TOKEN="Token eyJhbGci..."

def verify_token():
    """Check if the token is valid by calling a lightweight API."""
    url = f"{BASE_URL}/api/user/isUserAllowedToLogout"
    headers = {
        "Authorization": TOKEN,
        "Accept": "application/json",
    }
    r = requests.get(url, headers=headers)
    print("Verification status code:", r.status_code)
    print("Response:", r.text)
    return r.ok

def fetch_problems():
    """Fetch all problems in the Smart Interviews Primary contest."""
    url = f"{BASE_URL}/api/contest/getFilteredProblems"
    headers = {
        "Authorization": TOKEN,
        "Accept": "application/json",
    }
    payload = {
        "contestSlug": "smart-interviews-primary",
        "filterTags": [],
        "filterDifficulty": [],
        "filterStatus": []
    }
    r = requests.post(url, headers=headers, json=payload)
    r.raise_for_status()
    return r.json()

def fetch_problem_html(slug):
    """
    Fetch problem details from the API.
    This replaces the old HTML-based fetch.
    """
    url = f"{BASE_URL}/api/problem/{slug}"
    headers = {
        "Authorization": TOKEN,
        "Accept": "application/json",
    }
    r = requests.get(url, headers=headers)
    r.raise_for_status()
    return r.json()

def extract_problem_text(problem_json):
    """
    Extract title and description from the API JSON response.
    Returns a plain text version.
    """
    data = problem_json.get("data", {})
    title = data.get("title", "")
    description = data.get("description", "")
    return f"{title}\n\n{description}"

if __name__ == "__main__":
    if verify_token():
        print("✅ Token is valid. Fetching problems…")
        data = fetch_problems()
        problems = data["data"]["allProblems"]
        print(f"Found {len(problems)} problems")
        for p in problems[:5]:  # Preview first 5
            print(f"- {p['title']} ({p['slug']})")
    else:
        print("❌ Token is invalid or expired.")
