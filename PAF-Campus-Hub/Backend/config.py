import os

class Config:
    # Security key for sessions (keep this secret in production)
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-paf-iast'
    
    # Database Configuration
    basedir = os.path.abspath(os.path.dirname(__file__))
    
    # Point to the 'instance' folder explicitly
    SQLALCHEMY_DATABASE_URI = 'sqlite:///' + os.path.join(basedir, 'instance', 'campus_hub.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False