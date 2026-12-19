# CS-465 Full Stack Development I

Travlr Getaways is a MEAN stack travel booking application I built for SNHU CS-465. It has a customer website where people search trips by location and price, create an account, book a trip, and come back to see their itinerary. It also has an admin site that only administrators can use to manage trips, prices, reservations, and customers. Both sides share one REST API and one MongoDB database.

See [travlr/README.md](travlr/README.md) for how to install and run it.

## Architecture

**Compare and contrast the types of frontend development you used in your full stack project, including Express HTML, JavaScript, and the single-page application (SPA).**

The project started as an Express server that only handed out static HTML, with one file for every page. Each file repeated the same header and footer, so changing the menu meant editing every page. In Module Two I started turning those static pages into Handlebars templates that Express renders on the server, beginning with the home and travel pages, and in the final project I finished the rest. The header and footer became partials, and a route and a controller now build each page before sending it to the browser. The trip list started out hard-coded in the HTML. After that it was read from a JSON file, and in the end it came from the database through the API. Pages rendered by Express load fast and are easy for search engines to read, which matters for a public travel site. The cost is that every click asks the server for a whole new page.

JavaScript ran on both sides of the customer site. On the server it is Node.js and Express. In the browser it does almost nothing. The only script is a confirm box before a reservation is canceled, and the rest of the work happens on the server.

The admin site is an Angular SPA. The browser downloads it once, and after that Angular swaps components in and out and only sends JSON back and forth with the API. Saving a trip, deleting one, or filtering the list by category happens without reloading the page, which makes it feel like a desktop program. The trade-offs are a heavier first load, pages that search engines can't read well, and a second project to build and run. That is fine for an internal tool used by a few administrators, and it is why I kept the public side in Express and used Angular only for the admin side.

**Why did the backend use a NoSQL MongoDB database?**

MongoDB stores data as JSON-like documents, and the rest of the stack already uses JavaScript and JSON. A trip goes from MongoDB through Mongoose and Express to Handlebars or Angular in nearly the same shape, so there is no mapping between tables and objects. A document database is also flexible. When I added reservations and user roles, I added a schema and a field instead of migrating tables. MongoDB doesn't enforce a structure by itself, so I used Mongoose schemas to require every trip field, check that the price is written as a number such as 799.00, and keep trip codes unique. That way bad data is refused before it is saved.

## Functionality

**How is JSON different from JavaScript and how does JSON tie together the frontend and backend development pieces?**

JavaScript is a programming language with variables, functions, and logic. JSON is only a text format for data that borrows the look of a JavaScript object. It has stricter rules, like double quotes around every key and no functions or comments, so almost any language can read it. In this project JSON is what every piece passes to every other piece. The API answers with JSON, the customer site turns that JSON into HTML pages, and the Angular services turn it into TypeScript objects for the admin screens. When an administrator saves a trip, the form is sent as JSON in a PUT or POST. The seed data in `data/trips.json` is JSON too, and the login token is a JSON Web Token. Because everyone agrees on the format, I could change the admin site or the customer site without touching the API.

**Provide instances in the full stack process when you refactored code to improve functionality and efficiencies, and name the benefits that come from reusable user interface (UI) components.**

- **Static HTML to templates.** Turning the repeated header and footer into Handlebars partials meant a menu change is now made in one file.
- **Hard-coded trips to data.** The travel page first listed trips in the HTML, then looped over a JSON file, and finally got its trips from the REST API. Adding a trip no longer needs a code change.
- **File read to async API call.** The travel controller first read `trips.json` once with `readFileSync` when the server started, so new trips only showed up after a restart. In Module Five I replaced it with an async call to the API, so every visit gets the current trips from the database without blocking the server while it waits.
- **Database code moved into its own API.** In Module Five I moved the models out of `app_server` into `app_api` and put a REST API in front of them. The customer site started getting its trips from that API, and when I built the Angular admin site in Module Six it used the same endpoints.
- **One helper for API calls.** In the final project every customer page that needs trips, accounts, or reservations calls the API through one function in `app_server/config/api.js` instead of repeating `fetch` code in each controller.
- **Shared admin code.** One interceptor adds the JWT to every admin request and sends the user back to the login page if the token has expired. One function, `errorMessage`, turns any failed call into a sentence on the screen.

The clearest reusable UI component is `trip-card`. It is written once and used for every trip in the list, and it has its own Edit and Delete buttons. A fix or a style change made to it shows up on every card. It can also be tested on its own with mock data. The pages that use it stay short and only decide which trips to show. Reusable components save time, keep the screens consistent, and leave fewer places for bugs to hide.

## Testing

**Methods for request and retrieval necessitate various types of API testing of endpoints, in addition to the difficulties of testing with added layers of security. Explain your understanding of methods, endpoints, and security in a full stack application.**

An endpoint is a URL the API answers, such as `/api/trips` or `/api/trips/:tripCode`. The HTTP method says what to do with it. GET reads data, POST creates something, PUT changes something that exists, and DELETE removes it. Each pair of method and endpoint goes to one controller function, and the API answers with a status code: 200 or 201 when it works, 400 for bad input, 404 when the item doesn't exist, and 409 for a conflict like a trip code already in use.

Because each method changes data in its own way, each one needs its own tests. I tested every endpoint in Postman with both good and bad requests, and checked the status code and the JSON that came back. After a refused request I sent a GET to make sure nothing in the database had changed. The final collection has 63 requests and all of them pass. The Angular admin site also has 59 unit tests that run against mock data.

Security adds layers to test. Reading trips is open to anyone, but adding, editing, or deleting a trip needs a JWT from an administrator. Login checks the password against a salted hash and returns a token signed with a secret kept in a `.env` file. The route checks that token before the controller runs, and it answers 401 when the token is missing, broken, or expired, and 403 when the token belongs to a customer. This makes testing harder because a protected request only works after logging in and copying the token into the next request. I had to test with no token, an altered token, a customer's token, and an administrator's token to know that every path was really protected. I also checked the browser side. Every admin page sends you to login if you are not signed in, and a customer can't sign in to the admin site even with the right password.

## Reflection

**How has this course helped you in reaching your professional goals? What skills have you learned, developed, or mastered in this course to help you become a more marketable candidate in your career field?**

I want to work as a software developer, and in this course I built one application from the database all the way to the browser. I had to make the pieces work together and keep them working as the project grew from static pages into a full stack app.

I learned to organize a Node.js and Express server with the MVC pattern, design a REST API, model data in MongoDB with Mongoose, and build an Angular SPA with components, services, routing, and guards. I also learned how authentication works in practice with hashed passwords, JWTs, and different rights for customers and administrators. Testing became part of how I work. I used Postman for the API, unit tests for Angular, and the browser's developer tools to watch the actual requests. I also got more comfortable with Git, keeping each module on its own branch and the history clean.

These are the skills employers ask for in web developer jobs. I now have a working project I can show and explain, piece by piece, in an interview.
