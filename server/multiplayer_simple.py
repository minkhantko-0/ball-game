from flask import Blueprint, request, jsonify, Response
import json
import time
from queue import Queue
from threading import Lock

multiplayer_bp = Blueprint('multiplayer', __name__)

shared_state = {"x": 100, "y": 50, "color": "purple"}
state_lock = Lock()
clients = []

@multiplayer_bp.route('/multiplayer/state', methods=['GET'])
def get_multiplayer_state():
    with state_lock:
        return jsonify(shared_state), 200

@multiplayer_bp.route('/multiplayer/move', methods=['POST'])
def post_multiplayer_move():
    data = request.json
    with state_lock:
        shared_state['x'] = data['x']
        shared_state['y'] = data['y']
        shared_state['color'] = data.get('color', shared_state['color'])
    return jsonify(shared_state), 200

@multiplayer_bp.route('/multiplayer/stream')
def stream():
    def event_stream():
        q = Queue()
        clients.append(q)
        try:
            while True:
                msg = q.get()
                yield f"data: {json.dumps(msg)}\n\n"
        finally:
            clients.remove(q)
    
    return Response(event_stream(), mimetype='text/event-stream')
