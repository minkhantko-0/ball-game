from flask import Flask
from config import Config
from routes import bpv1
from main_routes import main
from state_routes import state_bp
from auth_routes import auth_bp
from multiplayer_routes import socketio
from flask_cors import CORS

def create_app(config_class=Config):
    # Initialize Flask app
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
 
