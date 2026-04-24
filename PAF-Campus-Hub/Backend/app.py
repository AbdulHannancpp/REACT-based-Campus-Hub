from flask import Flask
from flask_cors import CORS
from models import db
from config import Config
from routes.auth_routes import auth_bp
from routes.admin_routes import admin_bp
from routes.student_routes import student_bp
from routes.faculty_routes import faculty_bp

app = Flask(__name__)

# 1. Enable CORS so React (port 3000) can talk to Flask (port 5000)
CORS(app)

# 2. Database Configuration (Loaded from config.py)
app.config.from_object(Config)

# 3. Initialize Database
db.init_app(app)

# 4. Register Blueprints (Connects all your route files)
app.register_blueprint(auth_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(student_bp)
app.register_blueprint(faculty_bp)

@app.route('/')
def home():
    return "PAF-IAST Campus Hub Backend is Running!"

# 5. Create Database Tables on Startup
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        print("Database tables created successfully.")
        
    app.run(debug=True, port=5000)