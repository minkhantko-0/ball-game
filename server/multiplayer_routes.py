from flask_socketio import SocketIO, emit

socketio = SocketIO()

shared_state = {"x": 100, "y": 50, "color": "purple"}

@socketio.on('connect')
def handle_connect():
    emit('state_update', shared_state)

@socketio.on('move')
def handle_move(data):
    shared_state['x'] = data['x']
    shared_state['y'] = data['y']
    shared_state['color'] = data.get('color', shared_state['color'])
    emit('state_update', shared_state, broadcast=True, include_self=False)
