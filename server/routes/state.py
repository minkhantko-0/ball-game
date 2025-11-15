from flask import Blueprint, request, jsonify
from datetime import datetime
from utils.storage import load_json, save_json
from utils.auth import require_auth
from utils.constants import STATE_FILE, MAX_HISTORY

state_bp = Blueprint('state', __name__)

def get_user_state(username: str) -> dict:
    states = load_json(STATE_FILE)
    return states.get(username, {'history': [], 'index': -1})

def save_user_state(username: str, state: dict):
    states = load_json(STATE_FILE)
    states[username] = state
    save_json(STATE_FILE, states)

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
        'xPercent': data['xPercent'],
        'yPercent': data['yPercent'],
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
