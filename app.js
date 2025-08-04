/**
 * Smart Calendar Conflict Resolver
 * 
 * This application demonstrates advanced Data Structures and Algorithms:
 * 1. Hybrid Storage: Array (≤100 events) → Interval Tree (>100 events)
 * 2. Interval Tree for efficient conflict detection
 * 3. Binary Search for sorted array operations
 * 4. Greedy algorithm for free time suggestions
 * 
 * @author DSA Calendar Project
 * @version 1.0
 */

// ===== GLOBAL VARIABLES =====
class SmartCalendar {
    constructor() {
        // Hybrid storage system
        this.storageMode = 'array'; // 'array' or 'tree'
        this.THRESHOLD = 5;
        this.events = []; // Sorted array for ≤5 events
        this.intervalTree = null; // Interval tree for >5 events
        
        // Calendar state
        this.currentDate = new Date();
        this.selectedDate = new Date();
        this.viewMode = 'day'; // 'day' or 'month'
        this.displayMode = 'timeline'; // 'timeline' or 'list'
        
        // UI elements
        this.tooltip = null;
        this.currentTimeIndicator = null;
        
        // Initialize the application
        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.setupEventListeners();
        this.initializeUI();
        this.loadFromLocalStorage();
        this.updateCalendar();
        this.updateStatistics();
        this.updateDSAInfo();
        this.startTimeIndicator();
    }

    /**
     * Set up all event listeners
     */
    setupEventListeners() {
        // Form events
        document.getElementById('eventForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addEvent();
        });

        document.getElementById('clearFormBtn').addEventListener('click', () => {
            // Show confirmation dialog
            if (confirm('Are you sure you want to clear all events? This action cannot be undone.')) {
                this.clearAllEvents(); // Use the new method instead of clearForm()
            }
        });

        // Calendar navigation
        document.getElementById('prevDayBtn').addEventListener('click', () => {
            this.navigateDate(-1);
        });

        document.getElementById('nextDayBtn').addEventListener('click', () => {
            this.navigateDate(1);
        });

        document.getElementById('todayBtn').addEventListener('click', () => {
            this.goToToday();
        });

        // View controls
        document.getElementById('dayViewBtn').addEventListener('click', () => {
            this.setViewMode('day');
        });

        document.getElementById('monthViewBtn').addEventListener('click', () => {
            this.setViewMode('month');
        });

        document.getElementById('gridToggleBtn').addEventListener('click', () => {
            this.toggleDisplayMode();
        });

        document.getElementById('filterBtn').addEventListener('click', () => {
            this.showFilterOptions();
        });



        // Modals

        document.getElementById('datePickerBtn').addEventListener('click', () => {
            this.showDatePicker();
        });

        document.getElementById('closeDatePickerBtn').addEventListener('click', () => {
            this.hideModal('datePickerModal');
        });

        document.getElementById('datePicker').addEventListener('change', (e) => {
            this.selectDate(new Date(e.target.value));
        });



        // Close modals on outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
            }
        });
    }

    /**
     * Initialize UI components
     */
    initializeUI() {
        this.tooltip = document.getElementById('tooltip');
        this.updateCurrentDate();
        this.generateTimeAxis();
        
    }

    /**
     * Add a new event to the calendar
     */
    addEvent() {
        const label = document.getElementById('eventLabel').value.trim();
        const startTime = document.getElementById('startTime').value;
        const endTime = document.getElementById('endTime').value;

        if (!label || !startTime || !endTime) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        // Convert times to minutes from midnight
        const startMinutes = this.timeToMinutes(startTime);
        const endMinutes = this.timeToMinutes(endTime);

        if (startMinutes >= endMinutes) {
            this.showNotification('End time must be after start time', 'error');
            return;
        }

        const event = {
            id: this.generateId(),
            label,
            start: startMinutes,
            end: endMinutes,
            date: new Date(this.selectedDate),
            conflict: false,
            rowIndex: 0
        };

        // Check for conflicts
        const conflicts = this.checkConflicts(event);
        if (conflicts.length > 0) {
            event.conflict = true;
            this.showConflictStatus(event, conflicts);
            
            // Suggest next free time when there are conflicts
            const suggestion = this.suggestNextFreeTime(event);
            if (suggestion) {
                this.showSuggestion(suggestion);
            }
        } else {
            this.addEventToStorage(event);
            this.showSuccessStatus(event);
        }

        this.updateCalendar();
        this.updateStatistics();
        this.updateDSAInfo();
        this.saveToLocalStorage();
    }

    /**
     * Add event to appropriate storage (array or tree)
     */
    addEventToStorage(event) {
        // Ensure event has the correct date
        event.date = new Date(this.selectedDate);
        
        if (this.storageMode === 'array') {
            this.insertEventToArray(event);
            
            // Check if we need to switch to tree mode
            if (this.events.length > this.THRESHOLD) {
                this.switchToTreeMode();
            }
        } else {
            this.insertEventToTree(event);
        }
    }

    /**
     * Insert event into sorted array using binary search
     * Time Complexity: O(n) for insertion, O(log n) for finding position
     */
    insertEventToArray(event) {
        const insertIndex = this.binarySearchInsertPosition(event.start);
        this.events.splice(insertIndex, 0, event);
    }

    /**
     * Binary search to find insertion position for sorted array
     * Time Complexity: O(log n)
     */
    binarySearchInsertPosition(startTime) {
        let left = 0;
        let right = this.events.length;

        while (left < right) {
            const mid = Math.floor((left + right) / 2);
            if (this.events[mid].start < startTime) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }

        return left;
    }

    /**
     * Switch from array to interval tree mode
     */
    switchToTreeMode() {
        console.log('Switching to Interval Tree mode...');
        this.storageMode = 'tree';
        this.intervalTree = new IntervalTree();
        
        // Transfer all events from array to tree
        for (const event of this.events) {
            this.intervalTree.insert(event.start, event.end, event);
        }
        
        this.events = []; // Clear array
        this.updateDSAInfo();
        this.showNotification('Switched to Interval Tree mode for better performance', 'info');
    }

    /**
     * Insert event into interval tree
     */
    insertEventToTree(event) {
        if (!this.intervalTree) {
            this.intervalTree = new IntervalTree();
        }
        this.intervalTree.insert(event.start, event.end, event);
    }

    /**
     * Check for conflicts using appropriate storage method
     * Time Complexity: O(n) for array, O(log n) for tree
     */
    checkConflicts(event) {
        if (this.storageMode === 'array') {
            return this.checkConflictsArray(event);
        } else {
            return this.checkConflictsTree(event);
        }
    }

    /**
     * Check conflicts using sorted array
     * Time Complexity: O(n) in worst case
     */
    checkConflictsArray(event) {
        const conflicts = [];
        const eventsForDate = this.filterEventsByDate(this.events, this.selectedDate);
        
        for (const existingEvent of eventsForDate) {
            if (this.eventsOverlap(event, existingEvent)) {
                conflicts.push(existingEvent);
            }
        }
        
        return conflicts;
    }

    /**
     * Check conflicts using interval tree
     * Time Complexity: O(log n) average case
     */
    checkConflictsTree(event) {
        const allOverlapping = this.intervalTree.searchOverlapping(event.start, event.end);
        return this.filterEventsByDate(allOverlapping, this.selectedDate);
    }

    /**
     * Check if two events overlap
     */
    eventsOverlap(event1, event2) {
        return event1.start < event2.end && event2.start < event1.end;
    }

    /**
     * Get the selected suggestion strategy from UI
     */
    getSuggestionStrategy() {
        const selectedStrategy = document.querySelector('input[name="suggestionStrategy"]:checked');
        return selectedStrategy ? selectedStrategy.value : 'greedy';
    }

    /**
     * Suggest next free time slot using selected algorithm
     * Time Complexity: O(n) for greedy, O(n log n) for best fit
     */
    suggestNextFreeTime(requestedEvent) {
        const strategy = this.getSuggestionStrategy();
        
        if (strategy === 'greedy') {
            return this.suggestNextFreeTimeGreedy(requestedEvent);
        } else {
            return this.suggestNextFreeTimeBestFit(requestedEvent);
        }
    }

    /**
     * Greedy Algorithm: Find the earliest available time slot
     * Time Complexity: O(n)
     * Space Complexity: O(1)
     * Strategy: First-Fit (earliest slot that fits)
     */
    suggestNextFreeTimeGreedy(requestedEvent) {
        const dayStart = 0; // 00:00
        const dayEnd = 1440; // 24:00
        const minDuration = 30; // Minimum 30 minutes
        const requestedDuration = requestedEvent ? (requestedEvent.end - requestedEvent.start) : 60;

        let currentTime = dayStart;
        const allEvents = this.storageMode === 'array' ? this.events : this.getAllEventsFromTree();
        const events = this.filterEventsByDate(allEvents, this.selectedDate);

        // Sort events by start time for efficient processing
        const sortedEvents = events.sort((a, b) => a.start - b.start);

        for (const event of sortedEvents) {
            const slotDuration = event.start - currentTime;
            
            // Check if this slot can fit the requested duration
            if (slotDuration >= requestedDuration) {
                            return {
                start: currentTime,
                end: currentTime + requestedDuration,
                duration: requestedDuration,
                algorithm: 'Greedy (Earliest Fit)'
            };
            }
            currentTime = Math.max(currentTime, event.end);
        }

        // Check if there's time after the last event
        const finalSlotDuration = dayEnd - currentTime;
        if (finalSlotDuration >= requestedDuration) {
            return {
                start: currentTime,
                end: currentTime + requestedDuration,
                duration: requestedDuration,
                algorithm: 'Greedy (Earliest Fit)'
            };
        }

        return null;
    }

    /**
     * Best Fit Algorithm: Find the most optimal time slot with least wasted time
     * Time Complexity: O(n log n) due to sorting
     * Space Complexity: O(n) to store all slots
     * Strategy: Best-Fit (slot with least unused time)
     */
    suggestNextFreeTimeBestFit(requestedEvent) {
        const dayStart = 0; // 00:00
        const dayEnd = 1440; // 24:00
        const minDuration = 30; // Minimum 30 minutes
        const requestedDuration = requestedEvent ? (requestedEvent.end - requestedEvent.start) : 60;

        const allEvents = this.storageMode === 'array' ? this.events : this.getAllEventsFromTree();
        const events = this.filterEventsByDate(allEvents, this.selectedDate);
        const sortedEvents = events.sort((a, b) => a.start - b.start);
        
        let currentTime = dayStart;
        const availableSlots = [];

        // Find all available slots
        for (const event of sortedEvents) {
            const slotDuration = event.start - currentTime;
            
            if (slotDuration >= requestedDuration) {
                const wastedTime = slotDuration - requestedDuration;
                availableSlots.push({
                    start: currentTime,
                    end: currentTime + requestedDuration,
                    duration: requestedDuration,
                    slotDuration: slotDuration,
                    wastedTime: wastedTime
                });
            }
            currentTime = Math.max(currentTime, event.end);
        }

        // Check slot after the last event
        const finalSlotDuration = dayEnd - currentTime;
        if (finalSlotDuration >= requestedDuration) {
            const wastedTime = finalSlotDuration - requestedDuration;
            availableSlots.push({
                start: currentTime,
                end: currentTime + requestedDuration,
                duration: requestedDuration,
                slotDuration: finalSlotDuration,
                wastedTime: wastedTime
            });
        }

        // If no slots available, return null
        if (availableSlots.length === 0) {
            return null;
        }

        // Find the slot with minimum wasted time (best fit)
        const bestSlot = availableSlots.reduce((best, current) => {
            return current.wastedTime < best.wastedTime ? current : best;
        });

        return {
            ...bestSlot,
            algorithm: 'Best Fit'
        };
    }

    /**
     * Get all events from interval tree using in-order traversal
     */
    getAllEventsFromTree() {
        if (!this.intervalTree || !this.intervalTree.root) return [];
        return this.intervalTree.inOrderTraversal();
    }

    /**
     * Show conflict status in UI
     */
    showConflictStatus(event, conflicts) {
        const statusDiv = document.getElementById('eventStatus');
        statusDiv.className = 'event-status status-error';
        
        const conflictList = conflicts.map(c => `${c.label} (${this.minutesToTime(c.start)}-${this.minutesToTime(c.end)})`).join(', ');
        
        statusDiv.innerHTML = `
            <div class="status-content">
                <h4>❌ Conflict Detected!</h4>
                <p><strong>${event.label}</strong> conflicts with:</p>
                <ul>
                    ${conflicts.map(c => `<li>${c.label} (${this.minutesToTime(c.start)}-${this.minutesToTime(c.end)})</li>`).join('')}
                </ul>
            </div>
        `;
    }

    /**
     * Show success status in UI
     */
    showSuccessStatus(event) {
        const statusDiv = document.getElementById('eventStatus');
        statusDiv.className = 'event-status status-success';
        
        statusDiv.innerHTML = `
            <div class="status-content">
                <h4>✅ Event Added Successfully!</h4>
                <p><strong>${event.label}</strong> scheduled for ${this.minutesToTime(event.start)}-${this.minutesToTime(event.end)}</p>
            </div>
        `;
    }

    /**
     * Show time suggestion in UI
     */
    showSuggestion(suggestion) {
        const statusDiv = document.getElementById('eventStatus');
        const currentClass = statusDiv.className;
        
        statusDiv.className = currentClass + ' status-suggestion';
        
        const suggestionHtml = `
            <div class="suggestion-content">
                <h4>💡 ${suggestion.algorithm}</h4>
                <p><strong>Time:</strong> ${this.minutesToTime(suggestion.start)} - ${this.minutesToTime(suggestion.end)} (${suggestion.duration} minutes)</p>
                ${suggestion.wastedTime !== undefined ? `<p><strong>Wasted Time:</strong> ${suggestion.wastedTime} minutes</p>` : ''}
                <p class="suggestion-details">
                    ${this.getAlgorithmExplanation(suggestion.algorithm)}
                </p>
            </div>
        `;
        
        statusDiv.innerHTML += suggestionHtml;
    }

    /**
     * Get explanation of the algorithm used
     */
    getAlgorithmExplanation(algorithm) {
        if (algorithm === 'Greedy (Earliest Fit)') {
            return 'Found the earliest available time slot that fits your event duration.';
        } else if (algorithm === 'Best Fit') {
            return 'Found the most optimal slot with minimal wasted time.';
        }
        return '';
    }

    /**
     * Update calendar visualization
     */
    updateCalendar() {
        this.generateTimelineGrid();
        this.renderEvents();
        this.updateEventList();
    }

    /**
     * Generate time axis (horizontal)
     */
    generateTimeAxis() {
        const timeSlots = document.querySelector('.time-slots-horizontal');
        timeSlots.innerHTML = '';
        
        for (let hour = 0; hour <= 24; hour++) {
            const timeSlot = document.createElement('div');
            timeSlot.className = 'time-slot-horizontal';
            timeSlot.textContent = `${hour.toString().padStart(2, '0')}:00`;
            timeSlots.appendChild(timeSlot);
        }
    }

    
    /**
     * Generate timeline grid
     */
    generateTimelineGrid() {
        const timelineGrid = document.querySelector('.timeline-grid');
        timelineGrid.innerHTML = '';
        // Start with no rows - rows will be added dynamically as events are added
    }

    /**
     * Create timeline row dynamically
     */
    createTimelineRow(rowIndex) {
        const timelineGrid = document.querySelector('.timeline-grid');
        const row = document.createElement('div');
        row.className = 'timeline-row';
        row.dataset.rowIndex = rowIndex;
        
        for (let hour = 0; hour < 24; hour++) {
            const cell = document.createElement('div');
            cell.className = 'timeline-cell';
            cell.dataset.hour = hour;
            cell.dataset.rowIndex = rowIndex;
            row.appendChild(cell);
        }
        
        timelineGrid.appendChild(row);
    }

    /**
     * Get row index for event positioning
     */
    getEventRowIndex(event) {
        const events = this.storageMode === 'array' ? this.events : this.getAllEventsFromTree();
        
        // Simple sequential assignment: first event gets row 0, second gets row 1, etc.
        const eventIndex = events.findIndex(e => e.id === event.id);
        return eventIndex === -1 ? events.length : eventIndex;
    }

    /**
     * Render events on the timeline
     */
    renderEvents() {
        // Clear existing event blocks
        document.querySelectorAll('.event-block').forEach(block => block.remove());
        
        const allEvents = this.storageMode === 'array' ? this.events : this.getAllEventsFromTree();
        
        // Filter events by selected date
        const events = this.filterEventsByDate(allEvents, this.selectedDate);
        
        // Clear existing rows
        document.querySelectorAll('.timeline-row').forEach(row => row.remove());
        
        // Create rows for each event
        for (let i = 0; i < events.length; i++) {
            this.createTimelineRow(i);
        }
        
        // Assign row indices and create event blocks
        events.forEach((event, index) => {
            event.rowIndex = index;
            this.createEventBlock(event);
        });
    }

    /**
     * Filter events by date
     */
    filterEventsByDate(events, targetDate) {
        const targetDateString = targetDate.toDateString();
        return events.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate.toDateString() === targetDateString;
        });
    }

    /**
     * Create event block element
     */
    createEventBlock(event) {
        const timelineGrid = document.querySelector('.timeline-grid');
        const startHour = Math.floor(event.start / 60);
        const endHour = Math.ceil(event.end / 60);
        const duration = endHour - startHour;
        
        // Calculate position and width
        const startOffset = (event.start % 60) / 60; // Minutes offset within hour
        const endOffset = (event.end % 60) / 60;
        
        const left = (startHour + startOffset) * 60; // 60px per hour
        const width = (duration - startOffset + endOffset) * 60;
        
        const eventBlock = document.createElement('div');
        eventBlock.className = `event-block ${event.conflict ? 'conflict' : ''}`;
        eventBlock.style.left = `${left}px`;
        eventBlock.style.width = `${width}px`;
        eventBlock.style.top = `${event.rowIndex * 60}px`;
        eventBlock.textContent = event.label;
        eventBlock.title = `${event.label} (${this.minutesToTime(event.start)}-${this.minutesToTime(event.end)})`;
        
        // Add event listeners
        eventBlock.addEventListener('mouseenter', (e) => {
            this.showEventTooltip(e, event);
        });
        
        eventBlock.addEventListener('mouseleave', () => {
            this.hideTooltip();
        });
        
        timelineGrid.appendChild(eventBlock);
    }



    /**
     * Update event list
     */
    updateEventList() {
        const eventList = document.getElementById('eventList');
        const allEvents = this.storageMode === 'array' ? this.events : this.getAllEventsFromTree();
        
        // Filter events by selected date
        const events = this.filterEventsByDate(allEvents, this.selectedDate);
        
        if (events.length === 0) {
            eventList.innerHTML = '<div class="empty-state"><p>No events scheduled for this date</p></div>';
            return;
        }
        
        eventList.innerHTML = '';
        
        events.forEach(event => {
            const eventItem = document.createElement('div');
            eventItem.className = `event-item ${event.conflict ? 'conflict' : ''} fade-in`;
            
            eventItem.innerHTML = `
                <div class="event-info">
                    <div class="event-title">${event.label}</div>
                    <div class="event-time">${this.minutesToTime(event.start)} - ${this.minutesToTime(event.end)}</div>
                </div>
                <div class="event-actions">
                    <button class="btn btn-small btn-danger" onclick="calendar.deleteEvent('${event.id}')">🗑️</button>
                </div>
            `;
            
            eventList.appendChild(eventItem);
        });
    }

    /**
     * Delete an event - REPLACE your existing deleteEvent method
     */
    deleteEvent(eventId) {
        let eventFound = false;
        
        if (this.storageMode === 'array') {
            const index = this.events.findIndex(e => e.id === eventId);
            if (index !== -1) {
                this.events.splice(index, 1);
                eventFound = true;
            }
        } else {
            // For tree, rebuild it without the deleted event
            const events = this.getAllEventsFromTree().filter(e => e.id !== eventId);
            if (events.length < this.getAllEventsFromTree().length) {
                eventFound = true;
                
                // Check if we should switch back to array mode
                if (events.length <= this.THRESHOLD) {
                    console.log('Switching back to Array mode...');
                    this.storageMode = 'array';
                    this.events = events;
                    this.intervalTree = null;
                    this.showNotification('Switched back to Array mode', 'info');
                } else {
                    this.intervalTree = new IntervalTree();
                    events.forEach(event => this.intervalTree.insert(event.start, event.end, event));
                }
            }
        }
        
        if (eventFound) {
            this.updateCalendar();
            this.updateStatistics();
            this.updateDSAInfo();
            this.saveToLocalStorage();
            this.showNotification('Event deleted successfully', 'success');
        } else {
            this.showNotification('Event not found', 'error');
        }
    }

    /**
     * Update statistics - REPLACE your existing updateStatistics method
     */
    updateStatistics() {
        // Get current total event count across all dates
        const allEvents = this.storageMode === 'array' ? this.events : this.getAllEventsFromTree();
        
        // Get events for selected date only
        const eventsForSelectedDate = this.filterEventsByDate(allEvents, this.selectedDate);
        
        const conflicts = eventsForSelectedDate.filter(e => e.conflict).length;
        const freeSlots = this.calculateFreeSlots(eventsForSelectedDate);
        const utilization = this.calculateUtilization(eventsForSelectedDate);
        
        // Update display with selected date events
        const totalEventsElement = document.getElementById('totalEvents');
        const conflictCountElement = document.getElementById('conflictCount');
        const freeSlotsElement = document.getElementById('freeSlots');
        const utilizationElement = document.getElementById('utilization');
        
        if (totalEventsElement) totalEventsElement.textContent = eventsForSelectedDate.length;
        if (conflictCountElement) conflictCountElement.textContent = conflicts;
        if (freeSlotsElement) freeSlotsElement.textContent = freeSlots;
        if (utilizationElement) utilizationElement.textContent = `${utilization}%`;
    }

    /**
     * Calculate free time slots
     */
    calculateFreeSlots(events = null) {
        const eventList = events || (this.storageMode === 'array' ? this.events : this.getAllEventsFromTree());
        const sortedEvents = eventList.sort((a, b) => a.start - b.start);
        
        let freeSlots = 0;
        let currentTime = 0;
        
        for (const event of sortedEvents) {
            if (event.start - currentTime >= 30) { // Minimum 30 minutes
                freeSlots++;
            }
            currentTime = Math.max(currentTime, event.end);
        }
        
        if (1440 - currentTime >= 30) {
            freeSlots++;
        }
        
        return freeSlots;
    }

    /**
     * Calculate time utilization percentage
     */
    calculateUtilization(events = null) {
        const eventList = events || (this.storageMode === 'array' ? this.events : this.getAllEventsFromTree());
        const totalMinutes = eventList.reduce((sum, event) => sum + (event.end - event.start), 0);
        return Math.round((totalMinutes / 1440) * 100);
    }

    /**
     * Update DSA information display - REPLACE your existing updateDSAInfo method
     */
    updateDSAInfo() {
        // Get total event count across all dates
        const eventCount = this.storageMode === 'array' ? this.events.length : this.getAllEventsFromTree().length;
        
        const storageModeElement = document.getElementById('storageMode');
        const eventCountElement = document.getElementById('eventCount');
        const timeComplexityElement = document.getElementById('timeComplexity');
        
        if (storageModeElement) {
            storageModeElement.textContent = this.storageMode === 'array' ? 'Array' : 'Interval Tree';
            // Add visual indicator for mode switching
            if (this.storageMode === 'array') {
                storageModeElement.style.color = '#DBAFA0'; 
            } else {
                storageModeElement.style.color = '#DBAFA0'; 
            }
        }
        
        if (eventCountElement) {
            eventCountElement.textContent = eventCount;
        }
        
        if (timeComplexityElement) {
            timeComplexityElement.textContent = this.storageMode === 'array' ? 'O(n)' : 'O(log n)';
        }
    }

    /**
     * Get total event count across all storage modes
     */
    getTotalEventCount() {
        return this.storageMode === 'array' ? this.events.length : this.getAllEventsFromTree().length;
    }

    /**
     * Show scheduling assistant
     */


    /**
     * Show date picker
     */
    showDatePicker() {
        const modal = document.getElementById('datePickerModal');
        const dateInput = document.getElementById('datePicker');
        dateInput.value = this.selectedDate.toISOString().split('T')[0];
        modal.classList.add('show');
    }

    /**
     * Hide modal
     */
    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('show');
    }

    /**
     * Navigate to different date
     */
    navigateDate(days) {
        this.selectedDate.setDate(this.selectedDate.getDate() + days);
        this.updateCurrentDate();
        this.updateCalendar();
        this.updateStatistics();
    }

    /**
     * Go to today
     */
    goToToday() {
        this.selectedDate = new Date();
        this.updateCurrentDate();
        this.updateCalendar();
        this.updateStatistics();
    }

    /**
     * Select specific date
     */
    selectDate(date) {
        this.selectedDate = date;
        this.updateCurrentDate();
        this.updateCalendar();
        this.updateStatistics();
        this.hideModal('datePickerModal');
    }

    /**
     * Update current date display
     */
    updateCurrentDate() {
        const dateElement = document.getElementById('currentDate');
        dateElement.textContent = this.selectedDate.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    /**
     * Set view mode
     */
    setViewMode(mode) {
        this.viewMode = mode;
        const dayBtn = document.getElementById('dayViewBtn');
        const monthBtn = document.getElementById('monthViewBtn');
        
        dayBtn.classList.toggle('active', mode === 'day');
        monthBtn.classList.toggle('active', mode === 'month');
        
        this.updateCalendar();
    }

    /**
     * Show filter options
     */
    showFilterOptions() {
        this.showNotification('Filter options coming soon!', 'info');
    }



    /**
     * Toggle display mode
     */
    toggleDisplayMode() {
        this.displayMode = this.displayMode === 'timeline' ? 'list' : 'timeline';
        const button = document.getElementById('gridToggleBtn');
        button.querySelector('.btn-text').textContent = this.displayMode === 'timeline' ? 'List' : 'Timeline';
        this.updateCalendar();
    }



    /**
     * Clear form
     */
    /**
     * Clear form and reset all events
     */
    clearForm() {
        // Clear form fields
        document.getElementById('eventForm').reset();
        
        // Clear event status
        document.getElementById('eventStatus').innerHTML = `
            <div class="status-placeholder">
                <p>Add an event to see status and suggestions</p>
            </div>
        `;
        document.getElementById('eventStatus').className = 'event-status';
    }

    /**
     * Clear all events from storage
     */
    clearAllEvents() {
        // Reset storage to array mode
        this.storageMode = 'array';
        this.events = [];
        this.intervalTree = null;
        
        // Update UI
        this.updateCalendar();
        this.updateStatistics();
        this.updateDSAInfo();
        this.saveToLocalStorage();
        
        // Force a small delay to ensure UI updates are processed
        setTimeout(() => {
            // Double-check the updates
            this.updateStatistics();
            this.updateDSAInfo();
        }, 100);
        
        // Show notification
        this.showNotification('All events cleared successfully', 'success');
    }

    /**
     * Show event tooltip
     */
    showEventTooltip(event, eventData) {
        const tooltipContent = `
            <strong>${eventData.label}</strong><br>
            Time: ${this.minutesToTime(eventData.start)} - ${this.minutesToTime(eventData.end)}<br>
            Category: ${eventData.category}<br>
            ${eventData.conflict ? '<span style="color: #ef4444;">⚠️ Conflict</span>' : ''}
        `;
        
        this.tooltip.innerHTML = tooltipContent;
        this.tooltip.style.left = (event.pageX + 10) + 'px';
        this.tooltip.style.top = (event.pageY - 10) + 'px';
        this.tooltip.classList.add('show');
    }

    /**
     * Hide tooltip
     */
    hideTooltip() {
        this.tooltip.classList.remove('show');
    }

    /**
     * Start current time indicator
     */
    startTimeIndicator() {
        setInterval(() => {
            this.updateCurrentTimeIndicator();
        }, 60000); // Update every minute
        this.updateCurrentTimeIndicator();
    }

    /**
     * Update current time indicator
     */
    updateCurrentTimeIndicator() {
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const currentHour = Math.floor(currentMinutes / 60);
        
        // Remove existing indicator
        if (this.currentTimeIndicator) {
            this.currentTimeIndicator.remove();
        }
        
        // Only show indicator if viewing today
        if (this.selectedDate.toDateString() === now.toDateString()) {
            const timelineGrid = document.querySelector('.timeline-grid');
            if (timelineGrid) {
                this.currentTimeIndicator = document.createElement('div');
                this.currentTimeIndicator.className = 'current-time-indicator';
                this.currentTimeIndicator.style.position = 'absolute';
                this.currentTimeIndicator.style.left = `${currentHour * 60}px`;
                this.currentTimeIndicator.style.top = '0';
                this.currentTimeIndicator.style.width = '2px';
                this.currentTimeIndicator.style.height = '100%';
                this.currentTimeIndicator.style.backgroundColor = '#ef4444';
                this.currentTimeIndicator.style.zIndex = '100';
                
                timelineGrid.appendChild(this.currentTimeIndicator);
            }
        }
    }

    /**
     * Utility functions
     */
    timeToMinutes(time) {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    }

    minutesToTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type} fade-in`;
        notification.textContent = message;
        
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '10000',
            maxWidth: '300px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease-out'
        });
        
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    /**
     * Save to local storage - REPLACE your existing saveToLocalStorage method
     */
    saveToLocalStorage() {
        const data = {
            storageMode: this.storageMode,
            events: this.storageMode === 'array' ? this.events : this.getAllEventsFromTree(),
            selectedDate: this.selectedDate.toISOString(),
            threshold: this.THRESHOLD
        };
        localStorage.setItem('smartCalendarData', JSON.stringify(data));
    }

    /**
     * Load from local storage - REPLACE your existing loadFromLocalStorage method
     */
    loadFromLocalStorage() {
        const saved = localStorage.getItem('smartCalendarData');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.storageMode = data.storageMode || 'array';
                this.selectedDate = new Date(data.selectedDate || Date.now());
                this.THRESHOLD = data.threshold || 5;
                
                const events = data.events || [];
                
                if (this.storageMode === 'array') {
                    this.events = events;
                    this.intervalTree = null;
                } else {
                    this.events = [];
                    this.intervalTree = new IntervalTree();
                    events.forEach(event => {
                        this.intervalTree.insert(event.start, event.end, event);
                    });
                }
                
                // Verify storage mode is correct based on current event count
                if (events.length <= this.THRESHOLD && this.storageMode === 'tree') {
                    this.storageMode = 'array';
                    this.events = events;
                    this.intervalTree = null;
                } else if (events.length > this.THRESHOLD && this.storageMode === 'array') {
                    this.switchToTreeMode();
                }
                
            } catch (error) {
                console.error('Error loading saved data:', error);
                // Reset to defaults on error
                this.storageMode = 'array';
                this.events = [];
                this.intervalTree = null;
            }
        }
    }
}

/**
 * Interval Tree Node Class
 * Used for efficient interval overlap detection
 */
class IntervalNode {
    constructor(start, end, data) {
        this.start = start;
        this.end = end;
        this.maxEnd = end; // Augmented field for efficient searching
        this.data = data;
        this.left = null;
        this.right = null;
    }
}

/**
 * Interval Tree Class
 * Implements interval tree for efficient overlap detection
 * Time Complexity: O(log n) for insert and search
 */
class IntervalTree {
    constructor() {
        this.root = null;
    }

    /**
     * Insert an interval into the tree
     * Time Complexity: O(log n)
     */
    insert(start, end, data) {
        this.root = this.insertNode(this.root, start, end, data);
    }

    insertNode(node, start, end, data) {
        if (node === null) {
            return new IntervalNode(start, end, data);
        }

        if (start < node.start) {
            node.left = this.insertNode(node.left, start, end, data);
        } else {
            node.right = this.insertNode(node.right, start, end, data);
        }

        // Update maxEnd
        node.maxEnd = Math.max(node.maxEnd, end);
        if (node.left) {
            node.maxEnd = Math.max(node.maxEnd, node.left.maxEnd);
        }
        if (node.right) {
            node.maxEnd = Math.max(node.maxEnd, node.right.maxEnd);
        }

        return node;
    }

    /**
     * Search for overlapping intervals
     * Time Complexity: O(log n) average case
     */
    searchOverlapping(start, end) {
        const result = [];
        this.searchOverlappingRecursive(this.root, start, end, result);
        return result;
    }

    searchOverlappingRecursive(node, start, end, result) {
        if (node === null) return;

        // Check if current node overlaps
        if (start < node.end && end > node.start) {
            result.push(node.data);
        }

        // If left child exists and could contain overlapping intervals
        if (node.left && node.left.maxEnd >= start) {
            this.searchOverlappingRecursive(node.left, start, end, result);
        }

        // If right child exists and could contain overlapping intervals
        if (node.right && node.right.maxEnd >= start && node.start <= end) {
            this.searchOverlappingRecursive(node.right, start, end, result);
        }
    }

    /**
     * In-order traversal to get all events
     * Time Complexity: O(n)
     */
    inOrderTraversal() {
        const result = [];
        this.inOrderTraversalRecursive(this.root, result);
        return result;
    }

    inOrderTraversalRecursive(node, result) {
        if (node === null) return;

        this.inOrderTraversalRecursive(node.left, result);
        result.push(node.data);
        this.inOrderTraversalRecursive(node.right, result);
    }
}

// ===== INITIALIZATION =====
let calendar;

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    calendar = new SmartCalendar();
});

// Expose calendar globally for debugging
window.calendar = calendar; 