const mongoose = require('mongoose');

// Define the reservation schema. It points at the customer and the trip
// instead of copying them, so an itinerary always shows the current trip
// details. The price is copied, because it is locked in when the trip is booked.
const reservationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'trips', required: true },
    travelers: { type: Number, required: true, min: 1, max: 10 },
    perPerson: { type: Number, required: true },
    total: { type: Number, required: true },
    bookedOn: { type: Date, default: Date.now }
});

// A customer can hold one reservation per trip
reservationSchema.index({ user: 1, trip: 1 }, { unique: true });

const Reservation = mongoose.model('reservations', reservationSchema);
module.exports = Reservation;
