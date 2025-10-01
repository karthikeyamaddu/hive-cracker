# search_duckduckgo.py
"""
Free alternative to Bing Search API using DuckDuckGo Search.
This mimics the structure of Bing's JSON output so existing code
in main.py works without major changes.
"""

from duckduckgo_search import DDGS

def site_search(site, q, count=5):
    """
    Perform a site-specific search using DuckDuckGo.
    
    Args:
        site (str): The domain to limit search to (e.g., 'leetcode.com').
        q (str): The search query string.
        count (int): Max number of results to return.

    Returns:
        dict: Mimics Bing API's structure: {"webPages": {"value": [...]}}
    """
    query = f"site:{site} {q}"
    results = []
    with DDGS() as ddgs:
        for r in ddgs.text(query, max_results=count):
            results.append({
                "name": r.get("title"),
                "snippet": r.get("body"),
                "url": r.get("href")
            })
    return {"webPages": {"value": results}}
