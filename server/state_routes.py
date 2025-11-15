from flask import Blueprint, request, jsonify
import json
from pathlib import Path
from datetime import datetime
from auth_routes import get_user_from_token

state_bp = Blueprint('state', __name__)

STATE_FILE = Path('user_states.json')
MAX_HISTORY = 10

def load_user_states():
    if STATE_FILE.exists():
        with open(STATE_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_user_states(states):
    with open(STATE_FILE, 'w') as f:
        json.dump(states, f)

def get_user_state(username):
    states = load_user_states()
    return states.get(username, {'history': [], 'index': -1})

def save_user_state(username, state):
    states = load_user_states()
    states[username] = state
    save_user_states(states)

def require_auth(f):
    def wrapper(*args, **kwargs):
        token = request.headers.get('Authorization', '').replace('Bearer ', '')
        username = get_user_from_token(token)
        if not username:
            return jsonify({'error': 'Authentication required'}), 401
        return f(username, *args, **kwargs)
    wrapper.__name__ = f.__name__
    return wrapper

@state_bp.route('/state', methods=['GET'])
@require_auth
def get_state(username):
    state = get_user_state(username)
    if state['history']:
        return jsonify(state), 200
    return jsonify(None), 404

@state_bp.route('/state', methods=['POST'])
@require_auth
def post_state(username):
    data = request.json
    state = get_user_state(username)
    
    new_entry = {
        'x': data['x'],
        'y': data['y'],
        'color': data['color'],
        'timestamp': datetime.utcnow().isoformat()
    }
    
    state['history'] = state['history'][:state['index'] + 1]
    state['history'].append(new_entry)
    if len(state['history']) > MAX_HISTORY:
        state['history'].pop(0)
    else:
        state['index'] += 1
    
    save_user_state(username, state)
    return jsonify(state), 201

@state_bp.route('/state/undo', methods=['POST'])
@require_auth
def undo_state(username):
    state = get_user_state(username)
    if state['index'] > 0:
        state['index'] -= 1
        save_user_state(username, state)
        return jsonify(state), 200
    return jsonify({'error': 'Nothing to undo'}), 400

@state_bp.route('/state/redo', methods=['POST'])
@require_auth
def redo_state(username):
    state = get_user_state(username)
    if state['index'] < len(state['history']) - 1:
        state['index'] += 1
        save_user_state(username, state)
        return jsonify(state), 200
    return jsonify({'error': 'Nothing to redo'}), 400
