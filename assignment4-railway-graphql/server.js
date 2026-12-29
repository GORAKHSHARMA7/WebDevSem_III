const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLInputObjectType,
  GraphQLEnumType,
  GraphQLID,
  GraphQLString,
  GraphQLInt,
  GraphQLList,
  GraphQLNonNull,
  GraphQLError
} = require('graphql');

const app = express();
const PORT = process.env.PORT || 4000;

// Helper for custom GraphQL errors compatible with graphql@15
function createGraphQLError(message, code) {
  return new GraphQLError(message, undefined, undefined, undefined, undefined, undefined, { code });
}

// ─────────────────────────────────────────────
//  In-memory Relational Data Stores
// ─────────────────────────────────────────────
const trains = [
  {
    id: '1',
    trainNumber: '12951',
    name: 'Mumbai Rajdhani Express',
    source: 'Mumbai',
    destination: 'Delhi',
    availableSeats: 5
  },
  {
    id: '2',
    trainNumber: '12301',
    name: 'Howrah Rajdhani Express',
    source: 'Kolkata',
    destination: 'Delhi',
    availableSeats: 3
  },
  {
    id: '3',
    trainNumber: '12627',
    name: 'Karnataka Express',
    source: 'Bengaluru',
    destination: 'Delhi',
    availableSeats: 2
  },
  {
    id: '4',
    trainNumber: '12002',
    name: 'Bhopal Shatabdi Express',
    source: 'Delhi',
    destination: 'Bhopal',
    availableSeats: 0 // Useful for testing seat-availability error
  },
  {
    id: '5',
    trainNumber: '12952',
    name: 'Delhi Rajdhani Express',
    source: 'Delhi',
    destination: 'Mumbai',
    availableSeats: 8
  }
];

const passengers = [
  { id: '1', name: 'Aarav Sharma', age: 24 },
  { id: '2', name: 'Priya Verma', age: 29 }
];

const bookings = [
  {
    pnr: 'PNR1001',
    trainId: '1',
    passengerId: '1',
    seatClass: 'AC_3',
    status: 'CONFIRMED'
  },
  {
    pnr: 'PNR1002',
    trainId: '2',
    passengerId: '2',
    seatClass: 'AC_2',
    status: 'CONFIRMED'
  }
];

let nextPassengerId = 3;
let nextPnrNumber = 1003;

// ─────────────────────────────────────────────
//  GraphQL Enums & Input Types
// ─────────────────────────────────────────────
const SeatClassEnum = new GraphQLEnumType({
  name: 'SeatClass',
  description: 'Available seat classes for railway booking',
  values: {
    SLEEPER: { value: 'SLEEPER' },
    AC_3: { value: 'AC_3' },
    AC_2: { value: 'AC_2' }
  }
});

const BookingInputType = new GraphQLInputObjectType({
  name: 'BookingInput',
  description: 'Input fields required to book a railway ticket',
  fields: {
    trainId: { type: new GraphQLNonNull(GraphQLID) },
    passengerName: { type: new GraphQLNonNull(GraphQLString) },
    passengerAge: { type: new GraphQLNonNull(GraphQLInt) },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) }
  }
});

// ─────────────────────────────────────────────
//  GraphQL Object Types (with nested resolvers)
// ─────────────────────────────────────────────
const TrainType = new GraphQLObjectType({
  name: 'Train',
  description: 'Railway train details and live seat availability',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    trainNumber: { type: new GraphQLNonNull(GraphQLString) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    source: { type: new GraphQLNonNull(GraphQLString) },
    destination: { type: new GraphQLNonNull(GraphQLString) },
    availableSeats: { type: new GraphQLNonNull(GraphQLInt) }
  })
});

const PassengerType = new GraphQLObjectType({
  name: 'Passenger',
  description: 'Passenger details with nested ticket bookings',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    age: { type: new GraphQLNonNull(GraphQLInt) },
    bookings: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(BookingType))),
      resolve: (passenger) => bookings.filter((b) => b.passengerId === passenger.id)
    }
  })
});

const BookingType = new GraphQLObjectType({
  name: 'Booking',
  description: 'Ticket booking with nested train and passenger objects',
  fields: () => ({
    pnr: { type: new GraphQLNonNull(GraphQLID) },
    train: {
      type: new GraphQLNonNull(TrainType),
      resolve: (booking) => trains.find((t) => t.id === booking.trainId)
    },
    passenger: {
      type: new GraphQLNonNull(PassengerType),
      resolve: (booking) => passengers.find((p) => p.id === booking.passengerId)
    },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) },
    status: { type: new GraphQLNonNull(GraphQLString) }
  })
});

// ─────────────────────────────────────────────
//  Root Query
// ─────────────────────────────────────────────
const RootQueryType = new GraphQLObjectType({
  name: 'Query',
  fields: {
    searchTrains: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(TrainType))),
      description: 'Filter trains by source and destination routes and check live seats',
      args: {
        source: { type: GraphQLString },
        destination: { type: GraphQLString }
      },
      resolve: (_, { source, destination }) => {
        return trains.filter((train) => {
          const matchesSource =
            !source || train.source.toLowerCase() === source.trim().toLowerCase();
          const matchesDestination =
            !destination ||
            train.destination.toLowerCase() === destination.trim().toLowerCase();
          return matchesSource && matchesDestination;
        });
      }
    },
    bookingByPNR: {
      type: BookingType,
      description: 'Fetch nested ticket, train, and passenger info by PNR',
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLID) }
      },
      resolve: (_, { pnr }) => {
        const booking = bookings.find(
          (b) => b.pnr.toUpperCase() === String(pnr).trim().toUpperCase()
        );
        if (!booking) {
          throw createGraphQLError(`Booking with PNR '${pnr}' not found.`, 'BOOKING_NOT_FOUND');
        }
        return booking;
      }
    }
  }
});

// ─────────────────────────────────────────────
//  Root Mutation
// ─────────────────────────────────────────────
const RootMutationType = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    bookTicket: {
      type: new GraphQLNonNull(BookingType),
      description: 'Validate seat availability, deduct seat, and generate a new PNR',
      args: {
        input: { type: new GraphQLNonNull(BookingInputType) }
      },
      resolve: (_, { input }) => {
        const { trainId, passengerName, passengerAge, seatClass } = input;

        const train = trains.find((t) => t.id === String(trainId));
        if (!train) {
          throw createGraphQLError(`Train with ID '${trainId}' not found.`, 'TRAIN_NOT_FOUND');
        }

        if (train.availableSeats <= 0) {
          throw createGraphQLError(
            `No seats available on ${train.name} (${train.trainNumber}). Booking rejected.`,
            'NO_SEATS_AVAILABLE'
          );
        }

        const trimmedName = passengerName.trim();
        if (!trimmedName) {
          throw createGraphQLError('Passenger name cannot be empty.', 'INVALID_INPUT');
        }

        if (passengerAge <= 0) {
          throw createGraphQLError('Passenger age must be greater than 0.', 'INVALID_INPUT');
        }

        // Reuse existing passenger with same name & age or create a new one
        let passenger = passengers.find(
          (p) =>
            p.name.toLowerCase() === trimmedName.toLowerCase() &&
            p.age === passengerAge
        );
        if (!passenger) {
          passenger = {
            id: String(nextPassengerId++),
            name: trimmedName,
            age: passengerAge
          };
          passengers.push(passenger);
        }

        // Deduct seat and generate PNR
        train.availableSeats -= 1;
        const newBooking = {
          pnr: `PNR${nextPnrNumber++}`,
          trainId: train.id,
          passengerId: passenger.id,
          seatClass,
          status: 'CONFIRMED'
        };
        bookings.push(newBooking);

        return newBooking;
      }
    },
    cancelTicket: {
      type: new GraphQLNonNull(BookingType),
      description: 'Cancel an existing booking and restore the available seat count',
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLID) }
      },
      resolve: (_, { pnr }) => {
        const booking = bookings.find(
          (b) => b.pnr.toUpperCase() === String(pnr).trim().toUpperCase()
        );
        if (!booking) {
          throw createGraphQLError(`Booking with PNR '${pnr}' not found.`, 'BOOKING_NOT_FOUND');
        }

        if (booking.status === 'CANCELLED') {
          throw createGraphQLError(`Booking '${booking.pnr}' is already cancelled.`, 'ALREADY_CANCELLED');
        }

        booking.status = 'CANCELLED';

        const train = trains.find((t) => t.id === booking.trainId);
        if (train) {
          train.availableSeats += 1;
        }

        return booking;
      }
    }
  }
});

// Build Schema
const schema = new GraphQLSchema({
  query: RootQueryType,
  mutation: RootMutationType
});

// ─────────────────────────────────────────────
//  Express Routes
// ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: 'Railway Ticket Booking GraphQL API',
    graphqlEndpoint: '/graphql',
    graphiql: `http://localhost:${PORT}/graphql`
  });
});

app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    graphiql: true,
    customFormatErrorFn: (err) => ({
      message: err.message,
      code: err.extensions?.code || err.originalError?.extensions?.code || 'GRAPHQL_ERROR',
      locations: err.locations,
      path: err.path
    })
  })
);

app.listen(PORT, () => {
  console.log(`Railway GraphQL API running at http://localhost:${PORT}/graphql`);
});
