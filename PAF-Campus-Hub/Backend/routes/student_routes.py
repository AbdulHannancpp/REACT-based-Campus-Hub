from flask import Blueprint, request, jsonify
from models import db, Student, Faculty, Complaint, ComplaintUpdate
from datetime import datetime
import random

student_bp = Blueprint('student_routes', __name__)

# ==========================
# STUDENT PROFILE ROUTES
# ==========================

@student_bp.route('/api/students', methods=['GET'])
def get_students():
    students = Student.query.all()
    return jsonify([{
        'id': s.student_id,
        'name': s.name,
        'email': s.email,
        'phone': s.phone,
        'program': s.program,
        'semester': s.semester,
        'cgpa': s.cgpa,
        'status': s.status,
        'enrollmentDate': s.enrollment_date.isoformat() if s.enrollment_date else "",
        'image': s.image_emoji
    } for s in students])

@student_bp.route('/api/students', methods=['POST'])
def add_student():
    data = request.json
    try:
        if Student.query.filter_by(student_id=data.get('id')).first():
             return jsonify({'error': 'Student ID already exists'}), 400

        new_student = Student(
            student_id=data.get('id'),
            name=data.get('name'),
            email=data.get('email'),
            phone=data.get('phone'),
            program=data.get('program'),
            semester=data.get('semester'),
            cgpa=float(data.get('cgpa') or 0.0),
            status='Active',
            enrollment_date=datetime.strptime(data.get('enrollmentDate'), '%Y-%m-%d').date() if data.get('enrollmentDate') else datetime.utcnow().date(),
            image_emoji='👨‍🎓'
        )
        db.session.add(new_student)
        db.session.commit()
        return jsonify({'message': 'Student added successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# NEW: Update Student
@student_bp.route('/api/students/<student_id>', methods=['PUT'])
def update_student(student_id):
    data = request.json
    student = Student.query.filter_by(student_id=student_id).first()
    
    if not student:
        return jsonify({'error': 'Student not found'}), 404
        
    try:
        student.name = data.get('name', student.name)
        student.email = data.get('email', student.email)
        student.phone = data.get('phone', student.phone)
        student.program = data.get('program', student.program)
        student.semester = data.get('semester', student.semester)
        student.cgpa = float(data.get('cgpa', student.cgpa))
        
        if data.get('enrollmentDate'):
             student.enrollment_date = datetime.strptime(data.get('enrollmentDate'), '%Y-%m-%d').date()

        db.session.commit()
        return jsonify({'message': 'Student updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

# NEW: Delete Student
@student_bp.route('/api/students/<student_id>', methods=['DELETE'])
def delete_student(student_id):
    student = Student.query.filter_by(student_id=student_id).first()
    
    if not student:
        return jsonify({'error': 'Student not found'}), 404

    try:
        # Optional: Delete related complaints/rooms first if strict FK constraints exist
        # But usually cascading delete or nullable FK handles this.
        db.session.delete(student)
        db.session.commit()
        return jsonify({'message': 'Student deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

# ==========================
# COMPLAINT ROUTES
# ==========================
# (Keep your existing Complaint Routes exactly as they were from the previous fix)
@student_bp.route('/api/complaints', methods=['GET'])
def get_complaints():
    complaints = Complaint.query.all()
    output = []
    for c in complaints:
        submitter_name = "Unknown"
        submitter_id = "N/A"
        department = "General"

        if c.student_ref:
            submitter_name = c.student_ref.name
            submitter_id = c.student_ref.student_id
            department = c.student_ref.program
        elif c.faculty_ref:
            submitter_name = c.faculty_ref.name
            submitter_id = c.faculty_ref.employee_id
            department = c.faculty_ref.department

        updates_list = [{
            'message': u.message,
            'user': u.updated_by,
            'date': u.date.isoformat()
        } for u in c.updates]

        output.append({
            'id': c.complaint_code,
            'title': c.title,
            'category': c.category,
            'priority': c.priority,
            'status': c.status,
            'location': c.location,
            'description': c.description,
            'assignedTo': c.assigned_to,
            'dateSubmitted': c.date_submitted.isoformat(),
            'lastUpdated': c.last_updated.isoformat(),
            'submittedBy': submitter_name,
            'studentId': submitter_id,
            'department': department,
            'images': [],
            'updates': updates_list
        })
    return jsonify(output)

@student_bp.route('/api/complaints', methods=['POST'])
def submit_complaint():
    data = request.json
    cmp_id = f"CMP{random.randint(100, 999)}"
    
    student = None
    faculty = None
    
    if data.get('studentId'):
        student = Student.query.filter_by(student_id=data.get('studentId')).first()
    if data.get('employeeId'):
        faculty = Faculty.query.filter_by(employee_id=data.get('employeeId')).first()
    
    new_complaint = Complaint(
        complaint_code=cmp_id,
        title=data.get('title'),
        category=data.get('category'),
        priority=data.get('priority'),
        status='Open',
        student_id_ref=student.id if student else None,
        faculty_id_ref=faculty.id if faculty else None,
        location=data.get('location'),
        description=data.get('description'),
        assigned_to='Pending Assignment',
        date_submitted=datetime.utcnow(),
        last_updated=datetime.utcnow()
    )
    
    initial_update = ComplaintUpdate(
        message='Complaint registered successfully',
        updated_by='System',
        complaint=new_complaint
    )
    
    db.session.add(new_complaint)
    db.session.add(initial_update)
    db.session.commit()
    return jsonify({'message': 'Complaint submitted successfully', 'id': cmp_id}), 201