import os

class Config:
    """Base configuration."""
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL", "sqlite:///instance/leafsense.db"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours
    
    # API Keys (never commit these!)
    PLANT_API_KEY = os.getenv("PLANT_API_KEY", "demo-key")
    LLM_API_KEY = os.getenv("LLM_API_KEY", "demo-key")
    
    # Flask-SeaSurf fix for AJAX forms
    WTF_CSRF_ENABLED = os.getenv("WTF_CSRF_ENABLED", "False").lower() == "true"
    
    # Production flag
    ENV = os.getenv("FLASK_ENV", "development")
    
    @staticmethod
    def init_app(app):
        pass

class DevelopmentConfig(Config):
    """Development configuration."""
    DEBUG = True

class ProductionConfig(Config):
    """Production configuration."""
    DEBUG = False

config_by_name = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": type("TestingConfig", (Config,), {"DEBUG": True})