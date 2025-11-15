from flask import Blueprint, request, jsonify
import uuid
from datetime import datetime, timedelta
from utils.storage import load_json, save_json
from utils.auth import get_user_from_token
from utils.constants import USERS_FILE, SESSIONS_FILE, SESSION_EXPIRY_DAYS

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/auth/signin', methods=['POST'])
def signin():
    data = request.json
    username = data.get('username', '').strip()
    
    if not username:
        return jsonify({'error': 'Username required'}), 400
    
    users = load_json(USERS_FILE)
    if username not in users:
        users[username] = {'created': datetime.utcnow().isoformat()}
        save_json(USERS_FILE, users)
    
    token = str(uuid.uuid4())
    sessions = load_json(SESSIONS_FILE)
    sessions[token] = {
        'username': username,
        'expires': (datetime.utcnow() + timedelta(days=SESSION_EXPIRY_DAYS)).isoformat()
    }
    save_json(SESSIONS_FILE, sessions)
    
    return jsonify({'token': token, 'username': username}), 200

@auth_bp.route('/auth/verify', methods=['POST'])
def verify():
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    username = get_user_from_token(token)
    
    if username:
        return jsonify({'username': username}), 200
    return jsonify({'error': 'Invalid token'}), 401
