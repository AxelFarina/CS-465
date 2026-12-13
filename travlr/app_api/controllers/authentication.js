const passport = require('passport');
const User = require('../models/user');

// A field counts only if it is text with something in it. This also keeps
// JSON objects such as {"$ne": null} out of the database query.
const hasText = (value) => typeof value === 'string' && value.trim() !== '';

// POST: /register - Creates a new user and returns a JSON Web Token
const register = async (req, res) => {
    // Validate message to ensure that all parameters are present
    if (!hasText(req.body.name) || !hasText(req.body.email) || !hasText(req.body.password)) {
        return res
            .status(400)
            .json({ message: 'All fields required' });
    }

    if (!User.isEmail(req.body.email)) {
        return res
            .status(400)
            .json({ message: 'Enter a valid email address' });
    }
    if (req.body.password.length < 8) {
        return res
            .status(400)
            .json({ message: 'The password needs at least 8 characters' });
    }

    try {
        // The role is not read from the request, so everyone who
        // registers is a customer
        const user = new User({
            name: req.body.name.trim(),                // Set User name
            email: req.body.email.trim().toLowerCase() // Set e-mail address
        });
        user.setPassword(req.body.password); // Set user password
        await user.save();

        // Return new user token
        const token = user.generateJWT();
        return res
            .status(200)
            .json({ token });
    } catch (err) {
        if (err.code === 11000) { // The unique email index rejected it
            return res
                .status(409)
                .json({ message: 'That email address is already registered' });
        }
        return res
            .status(400)
            .json({ message: err.message });
    }
};

// POST: /login - Checks the email and password and returns a JSON Web Token
const login = (req, res) => {
    // Validate message to ensure that email and password are present.
    if (!hasText(req.body.email) || !hasText(req.body.password)) {
        return res
            .status(400)
            .json({ message: 'All fields required' });
    }

    // Delegate authentication to passport module
    passport.authenticate('local', (err, user, info) => {
        if (err) { // Error in Authentication Process
            return res
                .status(500)
                .json({ message: err.message });
        }

        if (user) { // Auth succeeded - generate JWT and return to caller
            const token = user.generateJWT();
            return res
                .status(200)
                .json({ token });
        } else { // Auth failed return error
            return res
                .status(401)
                .json(info);
        }
    })(req, res);
};

// Export methods that drive endpoints.
module.exports = {
    register,
    login
};
