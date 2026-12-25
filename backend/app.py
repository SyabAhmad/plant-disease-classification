"""LeafSense Backend - Step 1: Basic Flask App with Google OAuth"""
import os
import urllib.parse
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timezone


# Initialize extensions
db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()


# --- Models ---
class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default="user")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email, "role": self.role}


# --- Create App ---
def create_app():
    app = Flask(__name__)
    
    # Ensure instance folder exists
    try:
        os.makedirs(instance_path := os.path.join(os.path.dirname(os.path.abspath(__file__)), "instance"), exist_ok=True)
    except:
        pass
    
    # Config
    app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-secret")
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv(
        "DATABASE_URL", f"sqlite:///{os.path.join(os.path.dirname(os.path.abspath(__file__)), 'instance', 'leafsense.db')}"
    )
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = 86400
    
    CORS(app, supports_credentials=True)
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    
    # --- Routes ---
    
    # --- Health check ---
    @app.route("/api/health")
    def health():
        return jsonify({"status": "ok", "message": "Backend running!"})
    
    # --- Auth routes ---
    
    # ✅ Register POST /api/auth/register
    @app.route("/api/auth/register", methods=["POST"])
    def register():
        data = request.get_json()
        if not data:
            abort(400, "No data provided")
        
        name = data.get("name")
        email = data.get("email")
        password = data.get("password")
        
        if not all([name, email, password]):
            abort(400, "Missing name, email, or password")
        
        # Check existing
        if User.query.filter_by(email=email).first():
            abort(409, "Email already registered")
        
        # Create user
        user = User(email=email, name=name)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        
        return jsonify({"user": user.to_dict(), "message": "Registered successfully"}), 201
    
    # ✅ Login POST /api/auth/login
    @app.route("/api/auth/login", methods=["POST"])
    def login():
        data = request.get_json()
        if not data:
            abort(400, "No data provided")
        
        email = data.get("email")
        password = data.get("password")
        
        if not all([email, password]):
            abort(400, "Missing email or password")
        
        user = User.query.filter_by(email=email).first()
        if not user or not user.check_password(password):
            abort(401, "Invalid credentials")
        
        return jsonify({"user": user.to_dict(), "message": "Logged in successfully"}), 200
    
    # ✅ Google OAuth Login GET /api/auth/google
    @app.route("/api/auth/google", methods=["GET"])
    def google_login():
        # Return Google OAuth URL
        client_id = os.getenv("GOOGLE_OAUTH_CLIENT_ID", "demo-client")
        redirect_uri = os.getenv("GOOGLE_OAUTH_REDIRECT_URI", "http://localhost:5000/api/auth/google/callback")
        
        # Google OAuth 2.0 authorization endpoint
        auth_url = "https://accounts.google.com/o/oauth2/v2/auth"
        params = {
            "client_id": client_id,
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "scope": "openid profile email",
            "access_type": "offline",
        }
        query_string = urllib.parse.urlencode(params)
        full_auth_url = f"{auth_url}?{query_string}"
        
        return jsonify({"auth_url": full_auth_url}), 200
    
    # ✅ Google OAuth Callback GET /api/auth/google/callback
    @app.route("/api/auth/google/callback", methods=["GET"])
    def google_callback():
        code = request.args.get("code")
        if not code:
            abort(400, "Authorization code missing")
        
        # In production, exchange code for tokens
        # For demo, return success with user info
        return jsonify({
            "message": "Google OAuth flow initiated",
            "code_received": code,
            "note": "Exchange this code for Google tokens and user info in production",
            "demo_user_info": {
                "email": "demo@gmail.com",
                "name": "Demo User",
                "picture": "https://lh3.googleusercontent.com/a/demo"
            }
        }), 200
    
    # ✅ Simple test route
    @app.route("/api/test")
    def test():
        return jsonify({"message": "Backend API working!"})
    
    return app


# Run directly
if __name__ == "__main__":
    host = os.getenv("FLASK_HOST", "0.0.0.0")
    port = int(os.getenv("FLASK_PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "1") == "1"
    
    print(f"🌿 LeafSense Backend starting at http://{host}:{port}")
    app = create_app()
    app.run(host=host, port=port, debug=debug)