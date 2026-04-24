from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

# ==============================
# ASSOCIATION TABLE (New!)
#Links Students <-> Courses
# ==============================
enrollments = db.Table('enrollments',
    db.Column('student_id', db.Integer, db.ForeignKey('student.id'), primary_key=True),
    db.Column('course_id', db.Integer, db.ForeignKey('course.id'), primary_key=True)
)

# ----------------------
# AUTHENTICATION MODELS
# ----------------------
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False)
    
    student_profile = db.relationship('Student', backref='user', uselist=False)
    faculty_profile = db.relationship('Faculty', backref='user', uselist=False)

# ----------------------
# STUDENT INFO MODULE
# ----------------------
class Student(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.String(20), unique=True, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    program = db.Column(db.String(50))
    semester = db.Column(db.String(10))
    cgpa = db.Column(db.Float)
    status = db.Column(db.String(20), default='Active')
    enrollment_date = db.Column(db.Date)
    image_emoji = db.Column(db.String(10), default='👨‍🎓') 

    complaints = db.relationship('Complaint', backref='student_ref')
    room_allocation = db.relationship('Room', backref='allocated_student', uselist=False)
    
    # NEW: Relationship to Course
    enrolled_courses = db.relationship('Course', secondary=enrollments, backref=db.backref('students', lazy='dynamic'))

# ----------------------
# FACULTY MODULE
# ----------------------
class Faculty(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.String(20), unique=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    
    name = db.Column(db.String(100), nullable=False)
    designation = db.Column(db.String(50))
    department = db.Column(db.String(50))
    email = db.Column(db.String(120))
    phone = db.Column(db.String(20))
    office_room = db.Column(db.String(20))
    specialization = db.Column(db.String(100))

    courses = db.relationship('Course', backref='instructor')
    complaints = db.relationship('Complaint', backref='faculty_ref')

class Course(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    course_code = db.Column(db.String(10), unique=True)
    name = db.Column(db.String(100))
    semester = db.Column(db.String(10))
    credits = db.Column(db.Integer)
    # This field becomes auto-calculated in logic, but we keep it for quick display
    students_enrolled = db.Column(db.Integer, default=0) 
    room = db.Column(db.String(20))
    schedule = db.Column(db.String(100))
    progress = db.Column(db.Integer, default=0)
    
    faculty_id = db.Column(db.Integer, db.ForeignKey('faculty.id'))

# ----------------------
# OTHER MODELS (Event, Hostel, Complaint, Inventory)
# ----------------------
# (Keep the rest of your models exactly as they were in the previous step)
class Event(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    event_code = db.Column(db.String(20), unique=True)
    title = db.Column(db.String(200), nullable=False)
    category = db.Column(db.String(50))
    date = db.Column(db.Date)
    time = db.Column(db.String(50))
    venue = db.Column(db.String(100))
    organizer = db.Column(db.String(100))
    attendees = db.Column(db.Integer, default=0)
    max_capacity = db.Column(db.Integer)
    status = db.Column(db.String(20))
    description = db.Column(db.Text)
    image_emoji = db.Column(db.String(10))
    _tags = db.Column(db.Text, default='[]')
    @property
    def tags(self): return json.loads(self._tags)
    @tags.setter
    def tags(self, value): self._tags = json.dumps(value)

class Hostel(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    hostel_id = db.Column(db.String(10), unique=True)
    name = db.Column(db.String(50))
    type = db.Column(db.String(10))
    total_rooms = db.Column(db.Integer)
    rooms = db.relationship('Room', backref='hostel')

class Room(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    room_number = db.Column(db.String(10))
    floor = db.Column(db.String(20))
    capacity = db.Column(db.Integer)
    type = db.Column(db.String(20))
    rent = db.Column(db.Integer)
    status = db.Column(db.String(20))
    hostel_id = db.Column(db.Integer, db.ForeignKey('hostel.id'))
    student_id = db.Column(db.Integer, db.ForeignKey('student.id'), nullable=True)
    _facilities = db.Column(db.Text, default='[]')
    @property
    def facilities(self): return json.loads(self._facilities)
    @facilities.setter
    def facilities(self, value): self._facilities = json.dumps(value)

class Complaint(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    complaint_code = db.Column(db.String(20), unique=True)
    title = db.Column(db.String(200))
    category = db.Column(db.String(50))
    priority = db.Column(db.String(20))
    status = db.Column(db.String(20))
    student_id_ref = db.Column(db.Integer, db.ForeignKey('student.id'), nullable=True)
    faculty_id_ref = db.Column(db.Integer, db.ForeignKey('faculty.id'), nullable=True)
    location = db.Column(db.String(100))
    description = db.Column(db.Text)
    assigned_to = db.Column(db.String(100))
    date_submitted = db.Column(db.DateTime, default=datetime.utcnow)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)
    updates = db.relationship('ComplaintUpdate', backref='complaint')

class ComplaintUpdate(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    complaint_id = db.Column(db.Integer, db.ForeignKey('complaint.id'))
    message = db.Column(db.String(500))
    updated_by = db.Column(db.String(50))
    date = db.Column(db.DateTime, default=datetime.utcnow)

class InventoryItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    item_code = db.Column(db.String(20), unique=True)
    name = db.Column(db.String(100))
    category = db.Column(db.String(50))
    quantity = db.Column(db.Integer)
    available = db.Column(db.Integer)
    in_use = db.Column(db.Integer)
    min_stock = db.Column(db.Integer)
    location = db.Column(db.String(100))
    condition = db.Column(db.String(20))
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)
    icon_emoji = db.Column(db.String(10))