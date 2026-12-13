// Bring in the contents of the .env file (JWT_SECRET)
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Without the secret no token can be signed or checked, so stop here
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing. Add it to the .env file in the travlr folder.');
}

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

// Define routers
var indexRouter = require('./app_server/routes/index');
var travelRouter = require('./app_server/routes/travel');
var accountRouter = require('./app_server/routes/account');
var bookingRouter = require('./app_server/routes/booking');
var apiRouter = require('./app_api/routes/index');

var handlebars = require('hbs');
var helpers = require('./app_server/config/helpers');
var { loadUser } = require('./app_server/config/session');

// Bring in the database, and make sure it has an administrator
var database = require('./app_api/models/db');
var ensureAdmin = require('./app_api/config/admin');
database.connection.once('connected', ensureAdmin);

// Wire in our authentication module
var passport = require('passport');
require('./app_api/config/passport');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'app_server', 'views'));

// register handlebars partials (https://www.npmjs.com/package/hbs)
handlebars.registerPartials(__dirname + '/app_server/views/partials');

handlebars.registerHelper(helpers);

app.set('view engine', 'hbs');
app.set('view options', { layout: 'layouts/layout' });

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(passport.initialize());

// Enable CORS
app.use('/api', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:4200');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  next();
});

// wire-up routes to controllers
app.use('/api', apiRouter);

// Unknown API addresses answer in JSON like the rest of the API
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// The customer pages need to know who is signed in
app.use(loadUser);
app.use('/', indexRouter);
app.use('/', accountRouter);
app.use('/', bookingRouter);
app.use('/travel', travelRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// Catch unauthorized error and create 401
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    return res
      .status(401)
      .json({ message: err.name + ': ' + err.message });
  }
  next(err); // anything else goes to the error handler below
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);

  // A bad API request, such as broken JSON, gets a JSON answer
  if (req.originalUrl.startsWith('/api')) {
    return res.json({ message: err.message });
  }
  res.render('error', { title: 'Error', notFound: err.status === 404 });
});

module.exports = app;
