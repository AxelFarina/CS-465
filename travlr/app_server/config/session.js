const jwt = require('jsonwebtoken');

const cookieName = 'travlr-token';

// The customer's token is kept in a cookie that page scripts can't read
// (httpOnly), and that the browser won't attach to a form posted from
// another website (sameSite).
const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 1000 // one hour, the same as the token
};

// Runs before every page. A valid token fills in res.locals.user, which the
// header uses to pick the menu links.
const loadUser = (req, res, next) => {
    const token = req.cookies[cookieName];
    res.locals.adminUrl = process.env.ADMIN_URL || 'http://localhost:4200';
    if (token) {
        try {
            res.locals.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
            req.token = token;
            // Don't keep private pages for the Back button after logging out
            res.set('Cache-Control', 'no-store');
        } catch (err) { // Expired or altered token
            res.clearCookie(cookieName);
        }
    }
    next();
};

// Sends the visitor to the login page first, and back here afterwards
const requireLogin = (req, res, next) => {
    if (!res.locals.user) {
        let back = req.originalUrl;
        if (req.method === 'POST') { // go back to the page that has the button
            back = req.path.endsWith('/cancel') ? '/reservations' : '/checkout';
        }
        return res.redirect('/login?next=' + encodeURIComponent(back));
    }
    next();
};

module.exports = { cookieName, cookieOptions, loadUser, requireLogin };
