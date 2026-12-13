const callApi = require('../config/api');
const { cookieName, cookieOptions } = require('../config/session');

// After logging in, go back only to a page on this site
const safeNext = (value) =>
    typeof value === 'string' && /^\/(?![\/\\])/.test(value) ? value : '/travel';

/* GET login page */
const loginPage = (req, res) => {
    res.render('login', { title: 'Login', page: 'login', next: safeNext(req.query.next) });
};

/* POST login form */
const login = async (req, res, next) => {
    const { email, password } = req.body;
    try {
        const { ok, status, data } = await callApi('/login', {
            method: 'POST', body: { email, password }
        });
        if (!ok) {
            return res.status(status).render('login', {
                title: 'Login', page: 'login', next: safeNext(req.body.next), email, error: data.message
            });
        }
        res.cookie(cookieName, data.token, cookieOptions);
        res.redirect(safeNext(req.body.next));
    } catch (err) {
        next(err);
    }
};

/* GET sign up page */
const signupPage = (req, res) => {
    res.render('signup', { title: 'Sign Up', page: 'login', next: safeNext(req.query.next) });
};

/* POST sign up form */
const signup = async (req, res, next) => {
    const { name, email, password, password2, agree } = req.body;
    const showError = (status, error) => res.status(status).render('signup', {
        title: 'Sign Up', page: 'login', next: safeNext(req.body.next), name, email, error
    });

    if (password !== password2) {
        return showError(400, 'The two passwords do not match');
    }
    if (!agree) {
        return showError(400, 'Please agree to the Terms of Use and Privacy Policy');
    }

    try {
        const { ok, status, data } = await callApi('/register', {
            method: 'POST', body: { name, email, password }
        });
        if (!ok) {
            return showError(status, data.message);
        }
        res.cookie(cookieName, data.token, cookieOptions); // signed in right away
        res.redirect(safeNext(req.body.next));
    } catch (err) {
        next(err);
    }
};

/* POST log out */
const logout = (req, res) => {
    res.clearCookie(cookieName);
    res.redirect('/');
};

module.exports = {
    loginPage,
    login,
    signupPage,
    signup,
    logout
};
