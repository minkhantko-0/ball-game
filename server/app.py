from flask import Flask
from flask_cors import CORS
from config import Config
from routes import bpv1
from routes.main import main
from routes.state import state_bp
from routes.auth import auth_bp
from routes.multiplayer import socketio

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    app.register_blueprint(bpv1, url_prefix='/api')
    app.register_blueprint(state_bp, url_prefix='/api')
    app.register_blueprint(auth_bp, url_prefix='/api')
    app.register_blueprint(main)
    
    socketio.init_app(app, cors_allowed_origins='*')
    
    CORS(app,
        supports_credentials=True, 
        origins='*',
        allow_headers=['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
        methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        expose_headers=['Content-Range', 'X-Content-Range']
    )

    return app
   
if __name__ == '__main__':
    app = create_app(Config)
    socketio.run(
        app,
        debug=Config.DEBUG,
        host=Config.SERVER_HOST,
        port=Config.FLASK_PORT,
        allow_unsafe_werkzeug=True
    )
