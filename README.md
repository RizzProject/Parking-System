# Parking System API

Simple parking management system built with Node.js and Express.

## Features
- View parking slot availability
- Park vehicle and generate ticket
- Calculate parking fees
- View parking history
- Manage active parkings

## Installation

1. Install dependencies:
```bash
npm install
```

2. Run the server:
```bash
npm start
```

3. For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### 1. Get All Parking Slots
```
GET /api/slots
```

### 2. Park a Vehicle
```
POST /api/park
Body: {
  "vehicleNumber": "B1234XYZ",
  "vehicleType": "car"
}
```

### 3. Get Ticket Info
```
GET /api/ticket/:ticketId
```

### 4. Exit Parking
```
POST /api/exit
Body: {
  "ticketId": 1
}
```

### 5. Get Parking History
```
GET /api/history
```

### 6. Get Active Parkings
```
GET /api/active
```

## Configuration
- Total slots: 20
- Rate: IDR 5,000 per hour
- Port: 3000 (default)

## Tech Stack
- Node.js
- Express.js
- Body-parser