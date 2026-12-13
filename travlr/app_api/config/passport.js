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
                const q = await User.findOne({ email: username }).exec();

                if (!q) { // No user has this email
                    return done(null, false, {
                        message: 'Incorrect username.'
                    });
                }
                if (!q.validPassword(password)) {
                    return done(null, false, {
                        message: 'Incorrect password.'
                    });
                }
                return done(null, q);
            } catch (err) { // Database error
                return done(err);
            }
        }
    )
);
