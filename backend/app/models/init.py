import json
from datetime import datetime, timezone, timedelta
from . import db

# Role constants
ROLE_USER = "user"
ROLE_ADMIN = "admin"

# Severity constants
SEVERITY_NONE = "none"
SEVERITY_LOW = "low"
SEVERITY_MODERATE = "moderate"
SEVERITY_HIGH = "high"

# Disease cause types
CAUSE_TYPE_FUNGAL = "fungal"
CAUSE_TYPE_BACTERIAL = "bacterial"
CAUSE_TYPE_VIRAL = "viral"
CAUSE_TYPE_HEALTHY = "healthy"

# ✅ User Model
class User(db.Model):
    __tablename__ = "users"
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default=ROLE_USER, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    chat_sessions = db.relationship("ChatSession", backref="owner", lazy=True)
    predictions = db.relationship("Prediction", backref="user", lazy=True)
    
    def __repr__(self):
        return f"<User {self.email}>"
    
    def set_password(self, password):
        """Hash password using Werkzeug"""
        from werkzeug.security import generate_password_hash
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """Verify password using Werkzeug"""
        from werkzeug.security import check_password_hash
        return check_password_hash(self.password_hash, password)
    
    def get_reset_token(self, expires_sec=1800):
        """Generate JWT reset token"""
        from itsdangerous import TimedJSONWebSignatureSerializer as Serializer
        s = Serializer(os.getenv("SECRET_KEY", "dev-secret-key"), expires_sec)
        return s.dumps({"user_id": self.id})
    
    @staticmethod
    def verify_reset_token(token):
        """Verify JWT reset token"""
        from itsdangerous import TimedJSONWebSignatureSerializer as Serializer
        s = Serializer(os.getenv("SECRET_KEY", "dev-secret-key"))
        try:
            user_id = s.loads(token)["user_id"]
            return User.query.get(user_id)
        except Exception:
            return None
    
    def to_dict(self):
        """Serialize user for API responses"""
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

# ✅ Disease Model (Catalog)
class Disease(db.Model):
    __tablename__ = "diseases"
    
    id = db.Column(db.Integer, primary_key=True)
    label = db.Column(db.String(80), unique=True, nullable=False)  # e.g., "Tomato___Early_blight"
    name = db.Column(db.String(100), nullable=False)  # e.g., "Early blight"
    crop = db.Column(db.String(50), nullable=False)  # e.g., "Tomato"
    cause_type = db.Column(db.String(20), nullable=False)  # fungal, bacterial, viral, healthy
    symptoms = db.Column(db.Text, nullable=False)
    treatment = db.Column(db.Text, nullable=False)
    prevention = db.Column(db.Text, nullable=False)
    severity = db.Column(db.String(20), default=SEVERITY_MODERATE)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    predictions = db.relationship("Prediction", backref="disease", lazy=True)
    
    def __repr__(self):
        return f"<Disease {self.name} ({self.crop})>"
    
    def to_dict(self):
        """Serialize disease for API responses"""
        return {
            "id": self.id,
            "label": self.label,
            "name": self.name,
            "crop": self.crop,
            "cause_type": self.cause_type,
            "symptoms": self.symptoms,
            "treatment": self.treatment,
            "prevention": self.prevention,
            "severity": self.severity,
        }

# ✅ ChatSession Model
class ChatSession(db.Model):
    __tablename__ = "chat_sessions"
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(120), nullable=False)  # auto-generated from first message
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    messages = db.relationship("Message", backref="session", lazy=True, cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<ChatSession {self.id} - {self.title}>"
    
    def to_dict(self):
        """Serialize chat session for API responses"""
        return {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

# ✅ Message Model
class Message(db.Model):
    __tablename__ = "messages"
    
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.Integer, db.ForeignKey("chat_sessions.id"), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # "user" or "assistant"
    content = db.Column(db.Text, nullable=False)
    image_path = db.Column(db.String(256), nullable=True)  # path to uploaded leaf image
    prediction_id = db.Column(db.Integer, db.ForeignKey("predictions.id"), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    prediction = db.relationship("Prediction", backref="messages", lazy=True)
    
    def __repr__(self):
        return f"<Message {self.id} - {self.role}>"
    
    def to_dict(self):
        """Serialize message for API responses"""
        return {
            "id": self.id,
            "session_id": self.session_id,
            "role": self.role,
            "content": self.content,
            "image_path": self.image_path,
            "prediction_id": self.prediction_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

# ✅ Prediction Model
class Prediction(db.Model):
    __tablename__ = "predictions"
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    disease_id = db.Column(db.Integer, db.ForeignKey("diseases.id"), nullable=True)
    confidence = db.Column(db.Float, nullable=False)  # 0.0 - 1.0
    top_k = db.Column(db.JSON, nullable=True)  # JSON list of top predictions
    provider = db.Column(db.String(50), nullable=False)  # e.g., "plant-api", "hf-endpoint"
    image_path = db.Column(db.String(256), nullable=True)  # path to uploaded image
    raw_response = db.Column(db.JSON, nullable=True)  # full API response for audit
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    user = db.relationship("User", backref="predictions", lazy=True)
    disease = db.relationship("Disease", backref="predictions", lazy=True)
    
    def __repr__(self):
        return f"<Prediction {self.id} - {self.disease.name if self.disease else 'Unknown'} ({self.confidence:.2f})>"
    
    def to_dict(self):
        """Serialize prediction for API responses"""
        return {
            "id": self.id,
            "user_id": self.user_id,
            "disease_id": self.disease_id,
            "confidence": self.confidence,
            "top_k": self.top_k,
            "provider": self.provider,
            "image_path": self.image_path,
            "raw_response": self.raw_response,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }