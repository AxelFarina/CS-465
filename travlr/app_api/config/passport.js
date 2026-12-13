const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/user');

// Check the email and password against the users collection
passport.use(
    new LocalStrategy(
        {
            usernameField: 'email'
        },
        async (username, password, done) => {
            try {
                const q = await User.findOne({ email: username.trim().toLowerCase() }).exec();

                // One message for both cases, so nobody can use the login
                // page to find out which emails have an account
                if (!q || !q.validPassword(password)) {
                    return done(null, false, {
                        message: 'Incorrect email or password'
                    });
                }
                return done(null, q);
            } catch (err) { // Database error
                return done(err);
            }
        }
    )
);
