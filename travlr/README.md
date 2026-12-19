# Travlr Getaways

MEAN stack travel booking application for SNHU CS-465 by Axel Farina.

- **Customer website** (Express and Handlebars, port 3000): search trips by location and price, sign up, book a trip, and see the itinerary.
- **REST API** (Express and Mongoose, port 3000 under `/api`): used by both sites.
- **Admin site** (Angular, port 4200): administrators manage trips, prices, reservations, and customers.

## Folders

| Folder | What it holds |
| --- | --- |
| `app_server` | Customer website: routes, controllers, views, and config |
| `app_api` | REST API: routes, controllers, models, and config |
| `app_admin` | Angular admin site |
| `data` | Seed trips and the text for the news, rooms, and meals pages |
| `public` | Images and CSS for the customer website |
| `postman` | API tests |

## Run it

You need Node.js (20.19+, 22.12+, or 24+) and a MongoDB server on this computer (port 27017).

1. If there is no `.env` file in this folder, copy `.env.example` to `.env` and fill in the values.
2. Install the packages: `npm install`
3. Load the 14 sample trips: `npm run seed`. This replaces the trips and clears all reservations. User accounts are kept.
4. Start the customer website and the API: `npm start`, then open http://localhost:3000
5. In a second terminal, start the admin site:
   `cd app_admin`, `npm install`, `npm start`, then open http://localhost:4200

## Accounts

- **Administrator:** the server creates one the first time it starts, from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`. Use those to log in to the admin site.
- **Customer:** use Sign up on the customer website. Everyone who signs up is a customer, and customers can't use the admin site. An administrator can set a new password for a customer who forgot theirs, on the Customers page.

## Add a trip image

Put the file in `public/images` and `app_admin/src/assets/images`, then add its name to `app_admin/src/app/data/trip-options.ts`.

## Tests

- **API:** import `postman/CS-465 Final Project.postman_collection.json` into Postman and run the collection. Before you run it, set its `adminEmail` and `password` variables to `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.
- **Admin site:** `npm test` in `app_admin`
