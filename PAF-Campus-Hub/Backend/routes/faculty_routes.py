from flask import Blueprint, request, jsonify
from models import db, Faculty, Course, Student

faculty_bp = Blueprint('faculty_routes', __name__)

# ==========================
# FACULTY DIRECTORY ROUTE (MISSING)
# ==========================
@faculty_bp.route('/api/faculty', methods=['GET'])
def get_all_faculty():
    faculties = Faculty.query.all()
    return jsonify([{
        'id': f.id,
        'employeeId': f.employee_id,
        'name': f.name,
        'designation': f.designation,
        'department': f.department,
        'email': f.email,
        'phone': f.phone,
        'image': '👨‍🏫'  # Default placeholder
    } for f in faculties])

# ==========================
# FACULTY DASHBOARD ROUTES
# ==========================

@faculty_bp.route('/api/faculty/<employee_id>', methods=['GET'])
def get_faculty_profile(employee_id):
    faculty = Faculty.query.filter_by(employee_id=employee_id).first()
    
    if not faculty:
        return jsonify({'error': 'Faculty member not found'}), 404

    return jsonify({
        'name': faculty.name,
        'designation': faculty.designation,
        'department': faculty.department,
        'employeeId': faculty.employee_id,
        'email': faculty.email,
        'phone': faculty.phone,
        'officeRoom': faculty.office_room,
        'specialization': faculty.specialization
    })

@faculty_bp.route('/api/faculty/<employee_id>/courses', methods=['GET'])
def get_faculty_courses(employee_id):
    faculty = Faculty.query.filter_by(employee_id=employee_id).first()
    
    if not faculty:
        return jsonify({'error': 'Faculty member not found'}), 404

    # Using the relationship defined in models.py
    my_courses = faculty.courses
    
    return jsonify([{
        'id': c.course_code,
        'name': c.name,
        'semester': c.semester,
        'students': c.students.count(), # Dynamic count from enrollment table
        'schedule': c.schedule,
        'room': c.room,
        'credits': c.credits,
        'progress': c.progress
    } for c in my_courses])

# ==========================
# HELPER: ASSIGN COURSE
# ==========================
@faculty_bp.route('/api/faculty/assign-course', methods=['POST'])
def assign_course():
    data = request.json
    employee_id = data.get('employeeId')
    course_code = data.get('courseCode')
    
    faculty = Faculty.query.filter_by(employee_id=employee_id).first()
    if not faculty:
        return jsonify({'error': 'Faculty not found'}), 404
        
    new_course = Course(
        course_code=course_code,
        name=data.get('courseName'),
        semester=data.get('semester', '1st'),
        credits=int(data.get('credits', 3)),
        students_enrolled=int(data.get('students', 0)),
        room=data.get('room', 'TBD'),
        schedule=data.get('schedule', 'TBD'),
        progress=int(data.get('progress', 0)),
        instructor=faculty
    )
    
    db.session.add(new_course)
    db.session.commit()
    
    return jsonify({'message': f'Course {course_code} assigned to {faculty.name}'}), 201