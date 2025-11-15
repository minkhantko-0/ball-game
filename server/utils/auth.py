from flask import request, jsonify
from datetime import datetime
from functools import wraps
from utils.storage import load_json
from utils.constants import SESSIONS_FILE

def get_user_from_token(token: str) -> str | None:
    sessions = load_json(SESSIONS_FILE)
    session = sessions.get(token)
    if session and datetime.fromisoformat(session['expires']) > datetime.utcnow():
        return session['username']
    return None

def require_auth(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = request.headers.get('Authorization', '').replace('Bearer ', '')
        username = get_user_from_token(token)
        if not username:
            return jsonify({'error': 'Authentication required'}), 401
        return f(username, *args, **kwargs)
    return wrapper
