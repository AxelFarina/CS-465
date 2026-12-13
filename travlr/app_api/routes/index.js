const express = require('express'); // Express app
const router = express.Router();    // Router logic
const jwt = require('jsonwebtoken'); // Enable JSON Web Tokens

// This is where we import the controllers we will route
const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');
const reservationsController = require('../controllers/reservations');
const usersController = require('../controllers/users');

// Method to authenticate our JWT
// Only a valid token reaches next(). Every other case ends here with a 401,
// so the trip controller never runs.
function authenticateJWT(req, res, next) {
    // console.log('In Middleware');

    const authHeader = req.headers['authorization'];
    // console.log('Auth Header: ' + authHeader);

    if (authHeader == null) {
        console.log('Auth Header Required but NOT PRESENT!');
        return res
            .status(401)
            .json({ message: 'Authorization header required' });
    }

    // The header must look like: Bearer <token>
    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) {
        console.log('Null Bearer Token');
        return res
            .status(401)
            .json({ message: 'Bearer token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }, (err, verified) => {
        if (err) { // Broken, altered, or expired token
            console.log('Token Validation Error: ' + err.message);
            return res
                .status(401)
                .json({ message: 'Token Validation Error!' });
        }
        req.auth = verified; // Set the auth param to the decoded object
        next();
    });
}

// Method to let only administrators through. It runs after authenticateJWT.
// 401 means "log in first", 403 means "your account may not do this".
function requireAdmin(req, res, next) {
    if (req.auth.role !== 'admin') {
        return res
            .status(403)
            .json({ message: 'Administrator account required' });
    }
    next();
}

// define route for registration endpoint
router
    .route('/register')
    .post(authController.register);

// define route for login endpoint
router
    .route('/login')
    .post(authController.login);

// define route for our trips endpoint
router
    .route('/trips')
    .get(tripsController.tripsList) // GET Method routes tripList
    .post(authenticateJWT, requireAdmin, tripsController.tripsAddTrip); // POST Method Adds a Trip

// GET Method routes tripsFindByCode - requires parameter
// PUT Method routes tripsUpdateTrip - requires parameter
// DELETE Method routes tripsDeleteTrip - requires parameter
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(authenticateJWT, requireAdmin, tripsController.tripsUpdateTrip)
    .delete(authenticateJWT, requireAdmin, tripsController.tripsDeleteTrip);

// define routes for our reservations endpoints - any signed-in user
router
    .route('/reservations')
    .get(authenticateJWT, reservationsController.reservationsList)
    .post(authenticateJWT, reservationsController.reservationsAdd);

router
    .route('/reservations/:reservationId')
    .delete(authenticateJWT, reservationsController.reservationsDelete);

// define routes for our customer endpoints - administrators only
router
    .route('/users')
    .get(authenticateJWT, requireAdmin, usersController.usersList);

router
    .route('/users/:userId')
    .put(authenticateJWT, requireAdmin, usersController.usersUpdate)
    .delete(authenticateJWT, requireAdmin, usersController.usersDelete);

module.exports = router;
