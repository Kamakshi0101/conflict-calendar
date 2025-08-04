# 📅 Smart Calendar Conflict Resolver

A sophisticated, dark-themed web application that demonstrates advanced Data Structures and Algorithms concepts through an interactive calendar scheduling system. Built with pure HTML, CSS, and JavaScript.

## 🎯 Project Overview

This application showcases real-world implementation of complex DSA concepts in a practical scheduling context, similar to Google Calendar or Outlook. It features a hybrid storage system that automatically switches between data structures based on performance requirements.

## 🧠 Core DSA Concepts Implemented

### 1. **Hybrid Storage System**
- **Array Mode** (≤100 events): Uses sorted array with binary search
- **Interval Tree Mode** (>100 events): Automatically switches for better performance
- **Threshold**: 5 events triggers the switch

### 2. **Interval Tree Implementation**
```javascript
class IntervalTree {
    // O(log n) insertion and search
    insert(start, end, data) { ... }
    searchOverlapping(start, end) { ... }
}
```

### 3. **Binary Search Algorithm**
```javascript
// O(log n) for finding insertion position
binarySearchInsertPosition(startTime) { ... }
```

### 4. **Greedy Algorithm**
- Suggests next available time slot
- Optimizes for earliest possible scheduling

### 5. **In-Order Traversal**
- Used for listing events in chronological order
- Essential for tree-to-array conversion

## 🚀 Features

### 📋 Event Management
- **Add Events**: Specify start/end times, labels, and categories
- **Conflict Detection**: Real-time overlap detection with visual indicators
- **Smart Suggestions**: Automatic free time slot recommendations
- **Event Categories**: Meeting, Maintenance, Blackout, User Event, Other

### 🕸️ Visual Interface
- **Dark Theme**: Modern, eye-friendly interface
- **Interactive Timeline**: 24-hour grid with drag-and-drop ready
- **Real-time Updates**: Live conflict detection and status updates
- **Responsive Design**: Works on desktop, tablet, and mobile

### 📊 Analytics & Statistics
- **Event Count**: Total scheduled events
- **Conflict Tracking**: Number of overlapping events
- **Utilization Rate**: Percentage of day occupied
- **Free Slots**: Available time periods

### 🤖 Smart Assistant
- **Scheduling Recommendations**: AI-powered suggestions
- **Conflict Resolution**: Automatic conflict detection
- **Performance Insights**: DSA mode switching information

## 🏗️ Technical Architecture

### Frontend Stack
- **HTML5**: Semantic markup and accessibility
- **CSS3**: Modern styling with CSS Grid and Flexbox
- **JavaScript ES6+**: Modular, object-oriented design
- **Local Storage**: Persistent data across sessions

### Data Structures
```javascript
// Array Mode (≤100 events)
events = [
    { id, label, start, end, category, conflict },
    // ... sorted by start time
];

// Tree Mode (>100 events)
intervalTree = new IntervalTree();
// Augmented BST with maxEnd for efficient searching
```

### Performance Characteristics
| Operation | Array Mode | Tree Mode |
|-----------|------------|-----------|
| Insert | O(n) | O(log n) |
| Search | O(n) | O(log n) |
| Conflict Check | O(n) | O(log n) |
| Space | O(n) | O(n) |

## 🎨 UI Components

### Main Layout
```
┌─────────────────────────────────────────────────────────┐
│ Header: Title + Assistant Button                        │
├─────────────┬───────────────────────────┬───────────────┤
│ Form Panel  │     Calendar View         │ Event List    │
│ - Add Event │   - Timeline Grid         │ - Statistics  │
│ - DSA Info  │   - Time Axis             │ - Conflicts   │
└─────────────┴───────────────────────────┴───────────────┘
```

### Calendar Grid
- **Time Axis**: 00:00 to 23:00 hourly markers
- **Category Rows**: Different event types
- **Event Blocks**: Color-coded by category
- **Conflict Highlighting**: Red pulsing animation

## 🔧 Usage Instructions

### Adding Events
1. Fill in event details (label, start/end time, category)
2. Click "Add Event"
3. View conflict detection results
4. See suggested free time slots

### Navigation
- **Previous/Next**: Navigate between days
- **Today**: Jump to current date
- **Date Picker**: Select specific dates
- **View Toggle**: Switch between day/month views

### Conflict Resolution
- **Red Events**: Indicate conflicts
- **Assistant**: Provides resolution suggestions
- **Free Time**: Yellow-highlighted available slots

## 📁 File Structure
```
smart-calendar/
├── index.html          # Main HTML structure
├── styles.css          # Dark theme styling
├── app.js             # Core application logic
└── README.md          # Project documentation
```

## 🧪 DSA Implementation Details

### Interval Tree Structure
```javascript
class IntervalNode {
    constructor(start, end, data) {
        this.start = start;      // Interval start
        this.end = end;          // Interval end
        this.maxEnd = end;       // Augmented field
        this.data = data;        // Event data
        this.left = null;        // Left child
        this.right = null;       // Right child
    }
}
```

### Hybrid Switching Logic
```javascript
// Automatic mode switching
if (this.events.length > this.THRESHOLD) {
    this.switchToTreeMode();
    // Transfer all events to interval tree
    // Update time complexity display
}
```

### Conflict Detection Algorithm
```javascript
// O(log n) overlap detection
searchOverlapping(start, end) {
    // Use augmented maxEnd to skip irrelevant branches
    // Recursively search left and right subtrees
    // Return all overlapping intervals
}
```

## 🎯 Real-World Applications

This project demonstrates concepts used in:
- **Google Calendar**: Conflict detection and scheduling
- **Airline Booking Systems**: Resource allocation
- **Meeting Room Scheduling**: Time slot management
- **Task Management**: Dependency resolution
- **Resource Planning**: Capacity optimization

## 🚀 Getting Started

1. **Clone or Download** the project files
2. **Open** `index.html` in a modern web browser
3. **Start Adding Events** to see the DSA algorithms in action
4. **Watch the Mode Switch** when you exceed 100 events

## 🔍 Key Learning Outcomes

### Data Structure Selection
- Understanding when to use arrays vs. trees
- Performance trade-offs in real applications
- Adaptive algorithms based on data size

### Algorithm Efficiency
- Binary search for sorted data
- Tree traversal techniques
- Greedy algorithm implementation

### System Design
- Hybrid architecture patterns
- Performance monitoring
- User experience optimization

## 🎨 Design Philosophy

- **Dark Theme**: Reduces eye strain, modern aesthetic
- **Responsive**: Works on all device sizes
- **Accessible**: Keyboard navigation, screen reader friendly
- **Intuitive**: Clear visual feedback and status indicators

## 🔮 Future Enhancements

- **Drag & Drop**: Visual event rescheduling
- **Recurring Events**: Pattern-based scheduling
- **Multi-User**: Collaborative scheduling
- **Tree Visualization**: Educational DSA display
- **Export/Import**: Calendar data portability

## 📝 License

This project is created for educational purposes to demonstrate DSA concepts in a practical, real-world application.

---

**Built with ❤️ using advanced Data Structures and Algorithms** 