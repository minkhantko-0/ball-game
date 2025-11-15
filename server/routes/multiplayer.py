from flask_socketio import SocketIO, emit

socketio = SocketIO()

shared_state = {"xPercent": 10, "yPercent": 10, "color": "purple"}

@socketio.on('connect')
def handle_connect():
    emit('state_update', shared_state)

@socketio.on('move')
def handle_move(data):
    shared_state['xPercent'] = data['xPercent']
    shared_state['yPercent'] = data['yPercent']
    shared_state['color'] = data.get('color', shared_state['color'])
    emit('state_update', shared_state, broadcast=True, include_self=False)
