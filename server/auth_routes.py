from flask import Blueprint, request, jsonify
import json
import uuid
from pathlib import Path
from datetime import datetime, timedelta

auth_bp = Blueprint('auth', __name__)

USERS_FILE = Path('users.json')
SESSIONS_FILE = Path('sessions.json')

def load_users():
    if USERS_FILE.exists():
        with open(USERS_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f)

def load_sessions():
    if SESSIONS_FILE.exists():
        with open(SESSIONS_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_sessions(sessions):
    with open(SESSIONS_FILE, 'w') as f:
        json.dump(sessions, f)

def get_user_from_token(token):
    sessions = load_sessions()
    session = sessions.get(token)
    if session and datetime.fromisoformat(session['expires']) > datetime.utcnow():
        return session['username']
    return None

@auth_bp.route('/auth/signin', methods=['POST'])
def signin():
    data = request.json
    username = data.get('username', '').strip()
    
    if not username:
        return jsonify({'error': 'Username required'}), 400
    
    users = load_users()
    if username not in users:
        users[username] = {'created': datetime.utcnow().isoformat()}
        save_users(users)
    
    token = str(uuid.uuid4())
    sessions = load_sessions()
    sessions[token] = {
        'username': username,
        'expires': (datetime.utcnow() + timedelta(days=7)).isoformat()
    }
    save_sessions(sessions)
    
    return jsonify({'token': token, 'username': username}), 200

@auth_bp.route('/auth/verify', methods=['POST'])
def verify():
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    username = get_user_from_token(token)
    
    if username:
        return jsonify({'username': username}), 200
    return jsonify({'error': 'Invalid token'}), 401