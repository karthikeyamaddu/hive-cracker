from flask import Flask, render_template_string, request, jsonify, send_from_directory
import requests
import os

app = Flask(__name__, static_folder='frontend/assets', static_url_path='/assets')

@app.route('/')
def index():
    # Serve the new modular frontend
    try:
        with open('frontend/index.html', 'r', encoding='utf-8') as f:
            html_content = f.read()
        return html_content
    except FileNotFoundError:
        # Fallback to old frontend if new one doesn't exist yet
        with open('login_simple.html', 'r', encoding='utf-8') as f:
            html_content = f.read()
        return html_content

@app.route('/frontend/<path:filename>')
def serve_frontend(filename):
    return send_from_directory('frontend', filename)

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    
    try:
        response = requests.post(
            'https://hive.smartinterviews.in/api/user/login',
            headers={
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Origin': 'https://hive.smartinterviews.in',
                'Referer': 'https://hive.smartinterviews.in/login'
            },
            json=data,
            timeout=30
        )
        
        return jsonify({
            'status': response.status_code,
            'headers': dict(response.headers),
            'data': response.json()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/logout', methods=['PUT'])
def logout():
    data = request.json
    token = data.get('token')
    username = data.get('username', 'karthikeya_mv')
    
    if not token:
        return jsonify({'error': 'Token is required'}), 400
    
    try:
        response = requests.put(
            'https://hive.smartinterviews.in/api/user/updateLogoutAt',
            headers={
                'Authorization': f'token {token}',
                'Content-Type': 'application/json',
                'Accept': '*/*',
                'Origin': 'https://hive.smartinterviews.in',
                'Referer': 'https://hive.smartinterviews.in/',
                'role': 'USER',
                'username': username
            },
            json={},
            timeout=30
        )
        
        return jsonify({
            'status': response.status_code,
            'headers': dict(response.headers),
            'data': response.json()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/primary', methods=['POST'])
def primary():
    data = request.json
    token = data.get('token')
    username = data.get('username', 'karthikeya_mv')
    cookies = data.get('cookies', '')
    contest_slug = data.get('contestSlug', 'smart-interviews-primary')
    
    if not token:
        return jsonify({'error': 'Token is required'}), 400
    
    try:
        payload = {
            "contestSlug": contest_slug,
            "page": 0,
            "pageSize": 500,
            "filters": {
                "accepted": False,
                "partiallyAccepted": False,
                "notAccepted": False,
                "justOpened": False,
                "yetToOpen": False
            },
            "sortSuccessRate": 0,
            "sortUserTried": 0
        }
        
        headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'username': username,
            'role': 'USER',
            'Authorization': f'Token {token}'
        }
        
        # Add cookies if provided
        if cookies:
            headers['Cookie'] = cookies
        
        response = requests.post(
            'https://hive.smartinterviews.in/api/contest/startContest',
            headers=headers,
            json=payload,
            timeout=30
        )
        
        return jsonify({
            'status': response.status_code,
            'headers': dict(response.headers),
            'data': response.json()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/fetch-problems', methods=['POST'])
def fetch_problems():
    data = request.json
    token = data.get('token')
    username = data.get('username', 'karthikeya_mv')
    cookies = data.get('cookies', '')
    slugs = data.get('slugs', [])
    contest_slug = data.get('contestSlug', 'smart-interviews-primary')
    
    if not token:
        return jsonify({'error': 'Token is required'}), 400
    
    if not slugs:
        return jsonify({'error': 'Problem slugs are required'}), 400
    
    results = []
    
    for slug in slugs[:5]:  # Only first 5
        try:
            headers = {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'username': username,
                'role': 'USER',
                'Authorization': f'Token {token}'
            }
            
            if cookies:
                headers['Cookie'] = cookies
            
            response = requests.get(
                f'https://hive.smartinterviews.in/api/problem?problemSlug={slug}&contestSlug={contest_slug}',
                headers=headers,
                timeout=30
            )
            
            results.append({
                'slug': slug,
                'status': response.status_code,
                'data': response.json() if response.ok else {'error': response.text}
            })
            
        except Exception as e:
            results.append({
                'slug': slug,
                'error': str(e)
            })
    
    return jsonify({
        'status': 200,
        'results': results
    })

@app.route('/submit', methods=['POST'])
def submit_solution():
    data = request.json
    token = data.get('token')
    username = data.get('username', 'karthikeya_mv')
    cookies = data.get('cookies', '')
    code = data.get('code', '')
    problem_slug = data.get('problemSlug', 'sum-of-array-elements')
    contest_slug = data.get('contestSlug', 'smart-interviews-primary')
    
    if not token:
        return jsonify({'error': 'Token is required'}), 400
    
    if not code:
        return jsonify({'error': 'Code is required'}), 400
    
    try:
        # API-1: Submit solution
        submit_payload = {
            "code": code,
            "contestSlug": contest_slug,
            "custom": False,
            "input": "",
            "isCodeDebugContest": False,
            "language": "python3",
            "problemSlug": problem_slug
        }
        
        headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'username': username,
            'role': 'USER',
            'Authorization': f'Token {token}'
        }
        
        if cookies:
            headers['Cookie'] = cookies
        
        # Submit the solution
        submit_response = requests.post(
            'https://hive.smartinterviews.in/api/submission/submit',
            headers=headers,
            json=submit_payload,
            timeout=30
        )
        
        if not submit_response.ok:
            return jsonify({
                'error': 'Submit failed',
                'status': submit_response.status_code,
                'response': submit_response.text
            }), 400
        
        submit_data = submit_response.json()
        
        # Extract data for API-2
        solution_id = submit_data.get('data', {}).get('solutionId')
        language = submit_data.get('data', {}).get('language', 'python3')
        is_submit_request = submit_data.get('data', {}).get('isSubmitRequest', True)
        
        if not solution_id:
            return jsonify({
                'error': 'No solution ID received',
                'submit_response': submit_data
            }), 400
        
        # API-2: Get submission result
        result_url = f'https://hive.smartinterviews.in/api/submission/submissionResult?solutionId={solution_id}&language={language}&isSubmitRequest={is_submit_request}&contestSlug={contest_slug}&problemSlug={problem_slug}'
        
        result_response = requests.get(
            result_url,
            headers=headers,
            timeout=30
        )
        
        return jsonify({
            'status': 200,
            'submit_response': submit_data,
            'result_response': {
                'status': result_response.status_code,
                'data': result_response.json() if result_response.ok else {'error': result_response.text}
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)