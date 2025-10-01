import requests

url = "https://hive.smartinterviews.in/api/contest/startContest"

headers = {
    "Authorization": "Token eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImthcnRoaWtleWFfbXYiLCJoaXZlX3JvbGUiOiJVU0VSIiwidXNlcklkIjoiNjZmZWI2ODc3MmNiNWE5MjJiNTUyMDFjIiwiZ2VuZXJhdGVkQXQiOiIyMDI1LTA4LTEyVDE5OjAwOjU1Ljc5M1oiLCJpYXQiOjE3NTUwMjUyNTUsImV4cCI6MTc1NTI4NDQ1NSwic3ViIjoia2FydGhpa2V5YV9tdlVTRVIifQ.h2kcWIUCOA-XM8i6LlKubWeaK6XbIBq6koUFBI6mqRk",
    "Content-Type": "application/json",
    "Accept": "application/json",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
}

cookies = {
    "_clck": "uqaims%7C2%7Cfye%7C0%7C2050",
    "_clsk": "94d81e%7C1755025257289%7C7%7C1%7Ce.clarity.ms%2Fcollect",
    "_fbp": "fb.1.1755023286059.773296420683827337",
    "_ga": "GA1.2.44312908.1755023286",
    "MXCookie": "MXCookie",
    # Add others if needed
}

payload = {
    "contestSlug": "smart-interviews-primary",
    "filters": {
        "accepted": False,
        "partiallyAccepted": False,
        "notAccepted": False,
        "justOpened": False,
        "yetToOpen": False,
        "search": ""
    },
    "page": 0,
    "pageSize": 10,
    "sortSuccessRate": 0,
    "sortUserTried": 0
}

response = requests.post(url, headers=headers, cookies=cookies, json=payload)

print("Status code:", response.status_code)
print("Response JSON:", response.json())
