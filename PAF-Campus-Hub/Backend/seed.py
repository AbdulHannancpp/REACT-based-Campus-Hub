from app import app
from models import db, User, Student, Faculty, Event, Hostel, Room, Complaint, InventoryItem, Course
from datetime import datetime, date

def seed_data():
    with app.app_context():
        print("🗑️  Clearing old data...")
        db.drop_all()
        db.create_all()

        # ==============================
        # 1. CREATE USERS (Login Credentials)
        # ==============================
        print("👤 Creating Users...")
        
        # --- Admin ---
        admin = User(username='admin', password='password123', role='admin')
        
        # --- Faculty Users ---
        fac_ali = User(username='ali', password='password123', role='faculty')
        fac_ayesha = User(username='ayesha', password='password123', role='faculty')
        fac_bilal = User(username='bilal', password='password123', role='faculty')

        # --- Student Users ---
        stu_ahmed = User(username='ahmed', password='password123', role='student')
        stu_fatima = User(username='fatima', password='password123', role='student')
        stu_ali = User(username='ali_std', password='password123', role='student') # Changed username to avoid conflict
        stu_sara = User(username='sara', password='password123', role='student')
        stu_omar = User(username='omar', password='password123', role='student')
        stu_zainab = User(username='zainab', password='password123', role='student')
        stu_hamza = User(username='hamza', password='password123', role='student')
        stu_mariam = User(username='mariam', password='password123', role='student')

        db.session.add_all([admin, fac_ali, fac_ayesha, fac_bilal, 
                           stu_ahmed, stu_fatima, stu_ali, stu_sara, 
                           stu_omar, stu_zainab, stu_hamza, stu_mariam])
        db.session.commit()

        # ==============================
        # 2. CREATE FACULTY PROFILES
        # ==============================
        print("👨‍🏫 Creating Faculty Profiles...")
        faculty_members = [
            Faculty(employee_id='FAC-001', name='Dr. Ali', designation='Associate Professor', department='Computer Science', email='ali@pafiast.edu.pk', phone='0300-1111111', office_room='Block A, 101', specialization='AI & Robotics', user=fac_ali),
            Faculty(employee_id='FAC-002', name='Dr. Ayesha Khan', designation='Assistant Professor', department='Software Engineering', email='ayesha@pafiast.edu.pk', phone='0300-2222222', office_room='Block B, 204', specialization='Software Quality', user=fac_ayesha),
            Faculty(employee_id='FAC-003', name='Dr. Bilal Ahmed', designation='Lecturer', department='Artificial Intelligence', email='bilal@pafiast.edu.pk', phone='0300-3333333', office_room='Block A, 105', specialization='Deep Learning', user=fac_bilal),
        ]
        db.session.add_all(faculty_members)
        db.session.commit()

        # ==============================
        # 3. CREATE STUDENT PROFILES
        # ==============================
        print("👨‍🎓 Creating Student Profiles...")
        students = [
            Student(student_id='ST001', name='Ahmed Hassan', email='ahmed@test.com', program='Computer Science', semester='6th', cgpa=3.75, user=stu_ahmed, enrollment_date=date(2022, 9, 1)),
            Student(student_id='ST002', name='Fatima Khan', email='fatima@test.com', program='Software Engineering', semester='4th', cgpa=3.92, user=stu_fatima, enrollment_date=date(2023, 9, 1)),
            Student(student_id='ST003', name='Ali Raza', email='ali_std@test.com', program='Artificial Intelligence', semester='2nd', cgpa=3.45, user=stu_ali, enrollment_date=date(2024, 9, 1)),
            Student(student_id='ST004', name='Sara Ahmad', email='sara@test.com', program='Data Science', semester='8th', cgpa=3.88, user=stu_sara, enrollment_date=date(2021, 9, 1)),
            Student(student_id='ST005', name='Omar Farooq', email='omar@test.com', program='Computer Science', semester='6th', cgpa=3.20, user=stu_omar, enrollment_date=date(2022, 9, 1)),
            Student(student_id='ST006', name='Zainab Bibi', email='zainab@test.com', program='Software Engineering', semester='4th', cgpa=3.65, user=stu_zainab, enrollment_date=date(2023, 9, 1)),
            Student(student_id='ST007', name='Hamza Khan', email='hamza@test.com', program='Artificial Intelligence', semester='2nd', cgpa=3.10, user=stu_hamza, enrollment_date=date(2024, 9, 1)),
            Student(student_id='ST008', name='Mariam Yusaf', email='mariam@test.com', program='Data Science', semester='8th', cgpa=3.95, user=stu_mariam, enrollment_date=date(2021, 9, 1)),
        ]
        db.session.add_all(students)
        db.session.commit()

        # ==============================
        # 4. CREATE COURSES & ENROLLMENTS
        # ==============================
        print("📚 Creating Courses & Enrollments...")
        courses = [
            Course(course_code='CS401', name='Artificial Intelligence', semester='6th', credits=3, room='Lab 3', schedule='Mon, Wed 9:00 AM', progress=65, instructor=faculty_members[0]),
            Course(course_code='CS505', name='Machine Learning', semester='8th', credits=3, room='Lab 5', schedule='Tue, Thu 2:00 PM', progress=40, instructor=faculty_members[0]),
            Course(course_code='SE301', name='Software Design', semester='4th', credits=3, room='Room 101', schedule='Mon, Fri 11:00 AM', progress=55, instructor=faculty_members[1]),
            Course(course_code='AI202', name='Intro to Data Science', semester='2nd', credits=3, room='Lab 1', schedule='Wed, Thu 10:00 AM', progress=20, instructor=faculty_members[2]),
        ]
        db.session.add_all(courses)
        
        # Enroll Students
        courses[0].students.extend([students[0], students[4], students[7]]) # CS401: Ahmed, Omar, Mariam
        courses[1].students.extend([students[3], students[7]])             # CS505: Sara, Mariam
        courses[2].students.extend([students[1], students[5]])             # SE301: Fatima, Zainab
        courses[3].students.extend([students[2], students[6]])             # AI202: Ali, Hamza

        db.session.commit()

        # ==============================
        # 5. CREATE HOSTELS & ROOMS
        # ==============================
        print("🏠 Creating Hostels & Rooms...")
        hostel_a = Hostel(hostel_id='H1', name='PAF Hostel A', type='Boys', total_rooms=50)
        hostel_c = Hostel(hostel_id='H3', name='PAF Hostel C', type='Girls', total_rooms=40)
        db.session.add_all([hostel_a, hostel_c])
        db.session.commit()

        rooms = []
        # -- Boys Hostel Rooms --
        # Room 101: Full (Ahmed + Omar)
        rooms.append(Room(room_number='A-101', floor='1st', capacity=2, type='Double', rent=15000, status='Occupied', hostel=hostel_a, allocated_student=students[0])) # Ahmed is primary
        
        # Room 102: Half Full (Ali)
        rooms.append(Room(room_number='A-102', floor='1st', capacity=2, type='Double', rent=15000, status='Partially Occupied', hostel=hostel_a, allocated_student=students[2])) 
        
        # Room 103-105: Available
        rooms.append(Room(room_number='A-103', floor='1st', capacity=2, type='Double', rent=15000, status='Available', hostel=hostel_a))
        rooms.append(Room(room_number='A-104', floor='1st', capacity=1, type='Single', rent=25000, status='Available', hostel=hostel_a))
        
        # -- Girls Hostel Rooms --
        # Room 201: Full (Fatima)
        rooms.append(Room(room_number='C-201', floor='2nd', capacity=2, type='Double', rent=15000, status='Occupied', hostel=hostel_c, allocated_student=students[1]))
        
        # Room 202: Full (Sara)
        rooms.append(Room(room_number='C-202', floor='2nd', capacity=2, type='Double', rent=15000, status='Occupied', hostel=hostel_c, allocated_student=students[3]))
        
        # Room 203: Available
        rooms.append(Room(room_number='C-203', floor='2nd', capacity=1, type='Single', rent=25000, status='Available', hostel=hostel_c))

        db.session.add_all(rooms)
        
        # Manual hack to add roommates (since Room model only has one student_id currently)
        # In a real app, you might want a separate RoomAllocation table for multiple students per room.
        # For now, we rely on the primary student being linked.

        db.session.commit()

        # ==============================
        # 6. CREATE INVENTORY
        # ==============================
        print("📦 Creating Inventory...")
        inventory = [
            InventoryItem(item_code='INV001', name='Dell Latitude Laptops', category='Electronics', quantity=50, available=42, in_use=8, min_stock=10, location='Lab A', condition='Good'),
            InventoryItem(item_code='INV002', name='Multimedia Projectors', category='Electronics', quantity=20, available=18, in_use=2, min_stock=5, location='Store Room', condition='Excellent'),
            InventoryItem(item_code='INV003', name='Classroom Chairs', category='Furniture', quantity=200, available=180, in_use=20, min_stock=50, location='Basement', condition='Fair'),
            InventoryItem(item_code='INV004', name='Whiteboard Markers', category='Classroom', quantity=500, available=450, in_use=50, min_stock=100, location='Admin Office', condition='New'),
        ]
        db.session.add_all(inventory)

        # ==============================
        # 7. CREATE EVENTS
        # ==============================
        print("📅 Creating Events...")
        events = [
            Event(event_code='EVT001', title='Spring Welcome Party', category='Social', date=date(2025, 3, 15), time='5:00 PM', venue='Main Lawn', organizer='Student Council', attendees=200, max_capacity=500, status='Upcoming', tags=['Fun', 'Music']),
            Event(event_code='EVT002', title='AI Workshop 2025', category='Workshop', date=date(2025, 2, 20), time='10:00 AM', venue='Auditorium', organizer='Dr. Ali', attendees=50, max_capacity=100, status='Upcoming', tags=['Tech', 'Learning']),
            Event(event_code='EVT003', title='Sports Gala', category='Sports', date=date(2024, 11, 10), time='9:00 AM', venue='Sports Complex', organizer='Sports Dept', attendees=300, max_capacity=300, status='Completed', tags=['Cricket', 'Football']),
        ]
        db.session.add_all(events)

        db.session.commit()
        print("✅ Database Populated Successfully!")

if __name__ == '__main__':
    seed_data()