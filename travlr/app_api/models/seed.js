// Bring in the DB connection and the Trip schema
const Mongoose = require('./db');
const Trip = require('./travlr');
const Reservation = require('./reservation');

// Read seed data from json file
var fs = require('fs');
var trips = JSON.parse(fs.readFileSync('./data/trips.json','utf8'));

// delete any existing records, then insert seed data
// Reservations point at trips, so they are cleared as well. Users are kept.
const seedDB = async () => {
    await Reservation.deleteMany({});
    await Trip.deleteMany({});
    await Trip.syncIndexes(); // replaces the older index on code with a unique one
    const added = await Trip.insertMany(trips);
    console.log(`Added ${added.length} trips`);
};

// Close the MongoDB connection and exit
seedDB().then(async () => {
    await Mongoose.connection.close();
    process.exit(0);
}).catch(async (err) => {
    console.log('Seeding failed: ', err.message);
    await Mongoose.connection.close();
    process.exit(1);
});
