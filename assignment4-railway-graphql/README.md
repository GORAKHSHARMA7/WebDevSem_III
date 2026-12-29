# Assignment 4: Railway Ticket Booking GraphQL API

A multi-relational **GraphQL API** built with **Express** and **express-graphql** (with GraphiQL enabled) to manage trains, passengers, and ticket bookings with nested queries, enums, and seat-availability validation.

## Setup & Run

```bash
cd assignment4-railway-graphql
npm install
npm start
```

Open GraphiQL in your browser: `http://localhost:4000/graphql`

## Schema Overview

- **Enum `SeatClass`**: `SLEEPER`, `AC_3`, `AC_2`
- **Type `Train`**: `id`, `trainNumber`, `name`, `source`, `destination`, `availableSeats`
- **Type `Passenger`**: `id`, `name`, `age`, `bookings` (nested list)
- **Type `Booking`**: `pnr`, `train` (nested), `passenger` (nested), `seatClass`, `status`
- **Input `BookingInput`**: `trainId`, `passengerName`, `passengerAge`, `seatClass`

## Pre-seeded Sample Data

- Train `1`: Mumbai → Delhi (`availableSeats: 5`)
- Train `2`: Kolkata → Delhi (`availableSeats: 3`)
- Train `3`: Bengaluru → Delhi (`availableSeats: 2`)
- Train `4`: Delhi → Bhopal (`availableSeats: 0` — use to test booking rejection)
- Train `5`: Delhi → Mumbai (`availableSeats: 8`)
- Existing bookings: `PNR1001` (Aarav Sharma), `PNR1002` (Priya Verma)

## Sample GraphiQL Queries & Mutations

### 1. Search Trains
```graphql
query {
  searchTrains(source: "Mumbai", destination: "Delhi") {
    id
    trainNumber
    name
    source
    destination
    availableSeats
  }
}
```

### 2. Booking by PNR (Nested Train & Passenger)
```graphql
query {
  bookingByPNR(pnr: "PNR1001") {
    pnr
    seatClass
    status
    train {
      trainNumber
      name
      availableSeats
    }
    passenger {
      id
      name
      age
      bookings {
        pnr
        status
      }
    }
  }
}
```

### 3. Book Ticket
```graphql
mutation {
  bookTicket(input: {
    trainId: "1"
    passengerName: "Rohan Mehta"
    passengerAge: 22
    seatClass: AC_2
  }) {
    pnr
    seatClass
    status
    train {
      name
      availableSeats
    }
    passenger {
      name
      age
    }
  }
}
```

### 4. Cancel Ticket
```graphql
mutation {
  cancelTicket(pnr: "PNR1001") {
    pnr
    status
    train {
      name
      availableSeats
    }
  }
}
```
