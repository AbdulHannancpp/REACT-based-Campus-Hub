from app import app
from models import db, Faculty, Course, Student

def seed_courses():
    with app.app_context():
        print("🔄 Seeding Courses and Enrollments...")

        # 1. Find Dr. Ali (Faculty)
        faculty = Faculty.query.filter_by(employee_id='FAC-001').first()
        if not faculty:
            print("❌ Error: Faculty 'Dr. Ali' (FAC-001) not found. Run seed.py first.")
            return

        # 2. Find Students
        ahmed = Student.query.filter_by(student_id='ST001').first()
        fatima = Student.query.filter_by(student_id='ST002').first()
        ali_student = Student.query.filter_by(student_id='ST003').first() # Different form Dr. Ali

        if not ahmed or not fatima:
            print("❌ Error: Students not found. Run seed.py first.")
            return

        # 3. Create/Update Courses
        courses_data = [
            {
                'code': 'CS401', 'name': 'Artificial Intelligence', 'sem': '6th', 
                'room': 'Lab 3', 'schedule': 'Mon, Wed 9:00 AM', 'progress': 65,
                'students': [ahmed, fatima, ali_student] # Enroll 3 students
            },
            {
                'code': 'CS505', 'name': 'Machine Learning', 'sem': '8th', 
                'room': 'Lab 5', 'schedule': 'Tue, Thu 2:00 PM', 'progress': 40,
                'students': [fatima, ahmed] # Enroll 2 students
            }
        ]

        for c_data in courses_data:
            course = Course.query.filter_by(course_code=c_data['code']).first()
            
            if not course:
                # Create new course
                course = Course(
                    course_code=c_data['code'],
                    name=c_data['name'],
                    semester=c_data['sem'],
                    credits=3,
                    room=c_data['room'],
                    schedule=c_data['schedule'],
                    progress=c_data['progress'],
                    instructor=faculty
                )
                db.session.add(course)
                print(f"   + Created Course: {c_data['name']}")
            else:
                # Update existing
                course.instructor = faculty
                print(f"   ~ Updated Course: {c_data['name']}")

            # 4. Enroll Students
            course.students = c_data['students'] # This updates the enrollments table
            course.students_enrolled = len(c_data['students']) # Update the count for display
            
        db.session.commit()
        print(f"✅ Successfully assigned courses to {faculty.name} and enrolled students!")

if __name__ == '__main__':
    seed_courses()