from flask import Blueprint, request, jsonify
from models import db, InventoryItem, Hostel, Room, Event, Student
from datetime import datetime
import random

admin_bp = Blueprint('admin_routes', __name__)

# ==========================
# INVENTORY ROUTES
# ==========================

@admin_bp.route('/api/inventory', methods=['GET'])
def get_inventory():
    items = InventoryItem.query.all()
    return jsonify([{
        'id': item.item_code,
        'name': item.name,
        'category': item.category,
        'quantity': item.quantity,
        'available': item.available,
        'inUse': item.in_use,
        'minStock': item.min_stock,
        'location': item.location,
        'condition': item.condition,
        'lastUpdated': item.last_updated.isoformat() if item.last_updated else "",
        'icon': item.icon_emoji
    } for item in items])

@admin_bp.route('/api/inventory', methods=['POST'])
def add_inventory_item():
    data = request.json
    try:
        if InventoryItem.query.filter_by(item_code=data.get('id')).first():
             return jsonify({'error': 'Item ID already exists'}), 400

        new_item = InventoryItem(
            item_code=data.get('id'),
            name=data.get('name'),
            category=data.get('category'),
            quantity=int(data.get('quantity', 0)),
            available=int(data.get('quantity', 0)), 
            in_use=0,
            min_stock=int(data.get('minStockLevel', 0)),
            location=data.get('location'),
            condition=data.get('condition'),
            icon_emoji=data.get('icon', '📦')
        )
        db.session.add(new_item)
        db.session.commit()
        return jsonify({'message': 'Inventory item added successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# ==========================
# HOSTEL ROUTES (FIXED STATS)
# ==========================

@admin_bp.route('/api/hostels', methods=['GET'])
def get_hostel_data():
    hostels = Hostel.query.all()
    rooms = Room.query.all()
    
    hostel_list = []
    for h in hostels:
        # FIX: Count the ACTUAL number of rooms in the database for this hostel
        actual_total_rooms = Room.query.filter_by(hostel_id=h.id).count()
        
        # Count occupied rooms
        occupied_count = Room.query.filter_by(hostel_id=h.id, status='Occupied').count()
        
        hostel_list.append({
            'id': h.hostel_id,
            'name': h.name,
            'type': h.type,
            # Use the actual count, not the static 'total_rooms' capacity from the Hostel table
            'totalRooms': actual_total_rooms, 
            'occupied': occupied_count,
            'available': actual_total_rooms - occupied_count
        })

    # Format room list for the table
    room_list = []
    for r in rooms:
        student_name = r.allocated_student.name if r.allocated_student else None
        
        room_list.append({
            'id': r.room_number,
            'hostel': r.hostel.name if r.hostel else "Unknown",
            'floor': r.floor,
            'capacity': r.capacity,
            'occupied': r.capacity if r.status == 'Occupied' else 0,
            'status': r.status,
            'type': r.type,
            'rent': r.rent,
            'facilities': r.facilities,
            'students': [student_name] if student_name else []
        })

    return jsonify({'hostels': hostel_list, 'rooms': room_list})

@admin_bp.route('/api/hostels/allocate', methods=['POST'])
def allocate_room():
    data = request.json
    room_number = data.get('roomID') 
    student_id_str = data.get('studentID')

    room = Room.query.filter_by(room_number=room_number).first()
    student = Student.query.filter_by(student_id=student_id_str).first()
    
    if not room:
        return jsonify({'error': 'Room not found'}), 404
    
    if room.status == 'Occupied':
        return jsonify({'error': 'Room is already occupied'}), 400

    room.status = 'Occupied'
    if student:
        room.student_id = student.id
    
    db.session.commit()
    return jsonify({'message': 'Room allocated successfully'})

# ==========================
# EVENT ROUTES
# ==========================

@admin_bp.route('/api/events', methods=['GET'])
def get_events():
    events = Event.query.all()
    return jsonify([{
        'id': e.event_code,
        'title': e.title,
        'category': e.category,
        'date': e.date.isoformat() if e.date else "",
        'time': e.time,
        'venue': e.venue,
        'organizer': e.organizer,
        'attendees': e.attendees,
        'maxCapacity': e.max_capacity,
        'status': e.status,
        'description': e.description,
        'image': e.image_emoji,
        'tags': e.tags
    } for e in events])

@admin_bp.route('/api/events', methods=['POST'])
def create_event():
    data = request.json
    try:
        evt_id = f"EVT{random.randint(100,999)}"

        new_event = Event(
            event_code=evt_id,
            title=data.get('title'),
            category=data.get('category'),
            date=datetime.strptime(data.get('date'), '%Y-%m-%d').date() if data.get('date') else None,
            time=data.get('time'),
            venue=data.get('venue'),
            organizer=data.get('organizer'),
            max_capacity=int(data.get('maxCapacity', 0) or 0),
            status=data.get('status', 'Upcoming'),
            description=data.get('description'),
            image_emoji='📅', 
            tags=data.get('tags').split(',') if isinstance(data.get('tags'), str) else []
        )
        db.session.add(new_event)
        db.session.commit()
        return jsonify({'message': 'Event created successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# NEW: Delete Event (From previous conversation)
@admin_bp.route('/api/events/<event_id>', methods=['DELETE'])
def delete_event(event_id):
    event = Event.query.filter_by(event_code=event_id).first()
    
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    try:
        db.session.delete(event)
        db.session.commit()
        return jsonify({'message': 'Event deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400
    
# ... (Keep all existing code above) ...

# NEW: Update Inventory Item
@admin_bp.route('/api/inventory/<item_code>', methods=['PUT'])
def update_inventory_item(item_code):
    data = request.json
    item = InventoryItem.query.filter_by(item_code=item_code).first()
    
    if not item:
        return jsonify({'error': 'Item not found'}), 404

    try:
        item.name = data.get('name', item.name)
        item.category = data.get('category', item.category)
        
        # If quantity changes, we must recalculate 'available'
        if data.get('quantity') is not None:
            new_qty = int(data.get('quantity'))
            # Ensure we don't go below what is currently in use
            if new_qty < item.in_use:
                return jsonify({'error': f'Cannot reduce quantity below in-use count ({item.in_use})'}), 400
            item.quantity = new_qty
            item.available = new_qty - item.in_use

        item.min_stock = int(data.get('minStockLevel', item.min_stock))
        item.location = data.get('location', item.location)
        item.condition = data.get('condition', item.condition)
        item.last_updated = datetime.utcnow()
        
        db.session.commit()
        return jsonify({'message': 'Inventory item updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

# Delete Inventory Item
@admin_bp.route('/api/inventory/<item_code>', methods=['DELETE'])
def delete_inventory_item(item_code):
    item = InventoryItem.query.filter_by(item_code=item_code).first()
    
    if not item:
        return jsonify({'error': 'Item not found'}), 404
    
    try:
        db.session.delete(item)
        db.session.commit()
        return jsonify({'message': 'Item deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400