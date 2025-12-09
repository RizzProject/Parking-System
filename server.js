const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());

// Data storage (in-memory)
let parkingSlots = [];
let parkingHistory = [];
let slotIdCounter = 1;
let ticketIdCounter = 1;

// Initialize parking slots
const TOTAL_SLOTS = 20;
for (let i = 0; i < TOTAL_SLOTS; i++) {
  parkingSlots.push({
    id: slotIdCounter++,
    isOccupied: false,
    vehicle: null
  });
}

// Helper function to calculate parking fee
function calculateFee(entryTime, exitTime) {
  const hours = Math.ceil((exitTime - entryTime) / (1000 * 60 * 60));
  const ratePerHour = 5000; // IDR 5000 per hour
  return hours * ratePerHour;
}

// Routes

// 1. Get all parking slots status
app.get('/api/slots', (req, res) => {
  res.json({
    success: true,
    totalSlots: TOTAL_SLOTS,
    availableSlots: parkingSlots.filter(s => !s.isOccupied).length,
    occupiedSlots: parkingSlots.filter(s => s.isOccupied).length,
    slots: parkingSlots
  });
});

// 2. Park a vehicle (entry)
app.post('/api/park', (req, res) => {
  const { vehicleNumber, vehicleType } = req.body;

  if (!vehicleNumber || !vehicleType) {
    return res.status(400).json({
      success: false,
      message: 'Vehicle number and type are required'
    });
  }

  const availableSlot = parkingSlots.find(slot => !slot.isOccupied);

  if (!availableSlot) {
    return res.status(400).json({
      success: false,
      message: 'No available parking slots'
    });
  }

  const ticket = {
    ticketId: ticketIdCounter++,
    slotId: availableSlot.id,
    vehicleNumber,
    vehicleType,
    entryTime: new Date(),
    exitTime: null,
    fee: 0,
    status: 'active'
  };

  availableSlot.isOccupied = true;
  availableSlot.vehicle = {
    ticketId: ticket.ticketId,
    vehicleNumber,
    vehicleType,
    entryTime: ticket.entryTime
  };

  parkingHistory.push(ticket);

  res.json({
    success: true,
    message: 'Vehicle parked successfully',
    ticket: {
      ticketId: ticket.ticketId,
      slotId: ticket.slotId,
      vehicleNumber: ticket.vehicleNumber,
      vehicleType: ticket.vehicleType,
      entryTime: ticket.entryTime
    }
  });
});

// 3. Get parking ticket info
app.get('/api/ticket/:ticketId', (req, res) => {
  const ticketId = parseInt(req.params.ticketId);
  const ticket = parkingHistory.find(t => t.ticketId === ticketId);

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: 'Ticket not found'
    });
  }

  res.json({
    success: true,
    ticket
  });
});

// 4. Exit parking (checkout)
app.post('/api/exit', (req, res) => {
  const { ticketId } = req.body;

  if (!ticketId) {
    return res.status(400).json({
      success: false,
      message: 'Ticket ID is required'
    });
  }

  const ticket = parkingHistory.find(t => t.ticketId === ticketId && t.status === 'active');

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: 'Active ticket not found'
    });
  }

  const slot = parkingSlots.find(s => s.id === ticket.slotId);

  if (!slot) {
    return res.status(404).json({
      success: false,
      message: 'Slot not found'
    });
  }

  const exitTime = new Date();
  const fee = calculateFee(ticket.entryTime, exitTime);

  ticket.exitTime = exitTime;
  ticket.fee = fee;
  ticket.status = 'completed';

  slot.isOccupied = false;
  slot.vehicle = null;

  res.json({
    success: true,
    message: 'Vehicle checkout successful',
    receipt: {
      ticketId: ticket.ticketId,
      vehicleNumber: ticket.vehicleNumber,
      slotId: ticket.slotId,
      entryTime: ticket.entryTime,
      exitTime: ticket.exitTime,
      duration: `${Math.ceil((exitTime - ticket.entryTime) / (1000 * 60 * 60))} hours`,
      fee: `IDR ${fee.toLocaleString('id-ID')}`
    }
  });
});

// 5. Get parking history
app.get('/api/history', (req, res) => {
  res.json({
    success: true,
    totalRecords: parkingHistory.length,
    history: parkingHistory
  });
});

// 6. Get active parkings
app.get('/api/active', (req, res) => {
  const activeTickets = parkingHistory.filter(t => t.status === 'active');
  res.json({
    success: true,
    count: activeTickets.length,
    activeTickets
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚗 Parking System API running on http://localhost:${PORT}`);
  console.log(`📊 Total parking slots: ${TOTAL_SLOTS}`);
  console.log(`\nAvailable endpoints:`);
  console.log(`- GET  /api/slots     - View all parking slots`);
  console.log(`- POST /api/park      - Park a vehicle`);
  console.log(`- GET  /api/ticket/:id - Get ticket info`);
  console.log(`- POST /api/exit      - Exit parking`);
  console.log(`- GET  /api/history   - View parking history`);
  console.log(`- GET  /api/active    - View active parkings`);
});