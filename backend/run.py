"""Run the Flask application."""
from app import create_app
import os

# Create app using factory pattern
app = create_app(os.getenv("FLASK_ENV", "development"))

if __name__ == "__main__":
    # Run the Flask development server
    # In production, use a WSGI server like gunicorn
    host = os.getenv("FLASK_HOST", "0.0.0.0")
    port = int(os.getenv("FLASK_PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "1") == "1"
    
    print(f"🌿 LeafSense API running at http://{host}:{port}")
    print(f"📊 Environment: {os.getenv('FLASK_ENV', 'development')}")
    print(f"🗄️  Database: {app.config['SQLALCHEMY_DATABASE_URI']}")
    
    app.run(host=host, port=port, debug=debug)