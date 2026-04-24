from flask import Blueprint, request, jsonify
from models import db, User, Student, Faculty
from datetime import datetime

auth_bp = Blueprint('auth_routes', __name__)

# ==========================
# LOGIN ROUTE
# ==========================
@auth_bp.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    role = data.get('role')

    if not username or not password or not role:
        return jsonify({'error': 'Missing credentials'}), 400

    user = User.query.filter_by(username=username, role=role).first()

    if user and user.password == password:
        user_details = {
            'id': user.id,
            'username': user.username,
            'role': user.role,
            'name': user.username 
        }

        # Fetch profile-specific data
        if role == 'student' and user.student_profile:
            user_details['name'] = user.student_profile.name
            user_details['student_id'] = user.student_profile.student_id
        
        elif role == 'faculty' and user.faculty_profile:
            user_details['name'] = user.faculty_profile.name
            user_details['employee_id'] = user.faculty_profile.employee_id

        return jsonify({
            'message': 'Login successful',
            'user': user_details
        }), 200

    else:
        return jsonify({'error': 'Invalid username or password'}), 401

# ==========================
# REGISTER ROUTE (UPDATED)
# ==========================
@auth_bp.route('/api/register', methods=['POST'])
def register():
    data = request.json
    
    # 1. Validation
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Username already exists'}), 400
    
    role = data.get('role')
    
    # 2. Create Base User
    try:
        new_user = User(
            username=data['username'],
            password=data['password'], 
            role=role
        )
        db.session.add(new_user)
        db.session.flush() # Flush to get the new_user.id before committing

        # 3. Create Specific Profile
        if role == 'student':
            # Check for duplicate Student ID or Email
            if Student.query.filter_by(student_id=data.get('id')).first():
                db.session.rollback()
                return jsonify({'error': 'Student ID already registered'}), 400
            
            new_student = Student(
                student_id=data.get('id'), # e.g. ST005
                name=data.get('name'),
                email=data.get('email'),
                user_id=new_user.id, # Link to the new User account
                program=data.get('program', 'General'),
                semester='1st',
                status='Active',
                enrollment_date=datetime.utcnow()
            )
            db.session.add(new_student)

        elif role == 'faculty':
            # Check for duplicate Employee ID
            if Faculty.query.filter_by(employee_id=data.get('id')).first():
                db.session.rollback()
                return jsonify({'error': 'Employee ID already registered'}), 400

            new_faculty = Faculty(
                employee_id=data.get('id'), # e.g. FAC-005
                name=data.get('name'),
                email=data.get('email'),
                user_id=new_user.id, # Link to the new User account
                designation='Assistant Professor',
                department=data.get('department', 'General')
            )
            db.session.add(new_faculty)

        db.session.commit()
        return jsonify({'message': 'User registered successfully'}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400