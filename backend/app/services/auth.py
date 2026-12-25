"""Authentication Services"""
import os
import requests
from google.oauth2 import id_token
from google.auth import transport
from itsdangerous import TimedJSONWebSignatureSerializer as Serializer
from .models import User
from . import db


def authenticate(email, password):
    """Authenticate user with email and password"""
    user = User.query.filter_by(email=email).first()
    if user and user.check_password(password):
        return user
    return None


def register_user(data):
    """Register a new user"""
    from .models import User
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    
    if User.query.filter_by(email=email).first():
        return None, "Email already registered"
    
    user = User(email=email, name=name)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    
    return user, None


class GoogleOAuth:
    """Google OAuth authentication handler"""
    
    @staticmethod
    def get_google_provider_cfg():
        """Get Google's OAuth configuration"""
        return requests.get(
            "https://accounts.google.com/.well-known/openid-configuration"
        ).json()
    
    @staticmethod
    def generate_login_url(redirect_uri):
        """Generate Google OAuth login URL"""
        provider_cfg = GoogleOAuth.get_google_provider_cfg()
        authorization_endpoint = provider_cfg["authorization_endpoint"]
        
        import urllib.parse
        params = {
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "client_id": os.getenv("GOOGLE_OAUTH_CLIENT_ID", "demo-client-id"),
            "scope": "openid email profile",
            "access_type": "offline",
            "prompt": "select_account",
        }
        
        query_string = urllib.parse.urlencode(params)
        return f"{authorization_endpoint}?{query_string}"
    
    @staticmethod
    def verify_and_get_token(code, redirect_uri):
        """Verify Google OAuth code and get token"""
        provider_cfg = GoogleOAuth.get_google_provider_cfg()
        
        token_endpoint = provider_cfg["token_endpoint"]
        
        token_payload = {
            "code": code,
            "grant_type": "authorization_code",
            "client_id": os.getenv("GOOGLE_OAUTH_CLIENT_ID", "demo-client-id"),
            "client_secret": os.getenv("GOOGLE_OAUTH_CLIENT_SECRET", "demo-secret"),
            "redirect_uri": redirect_uri,
        }
        
        token_response = requests.post(token_endpoint, data=token_payload)
        
        if token_response.status_code != 200:
            return None, None
        
        tokens = token_response.json()
        id_token_value = tokens.get("id_token")
        
        if not id_token_value:
            return None, None
        
        # Verify the ID token
        try:
            id_info = id_token.verify_oauth2_token(
                id_token_value,
                requests.Request(),
                os.getenv("GOOGLE_OAUTH_CLIENT_ID", "demo-client-id")
            )
            
            # Get user info
            user_info = {
                "id": id_info.get("sub"),
                "email": id_info.get("email"),
                "name": id_info.get("name"),
                "given_name": id_info.get("given_name"),
                "picture": id_info.get("picture"),
            }
            
            return tokens.get("access_token"), user_info
            
        except Exception as e:
            print(f"Google ID token verification failed: {e}")
            return None, None