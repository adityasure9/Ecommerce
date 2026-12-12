# E-commerce Website (MERN)

An Amazon-style shopping site built with MongoDB, Express, React and Node.js.

## Features

- Sign up and sign in, with passwords hashed using bcrypt and sessions issued as JWTs in cookies
- Product catalog stored in MongoDB and seeded on server start
- Product detail page, cart and buy-now flow
- Input validation on the user model (email format, field lengths)

## Tech stack

| Layer | Tools |
|---|---|
| Front end | React, React Router |
| Back end | Node.js, Express, Mongoose |
| Auth | bcryptjs, jsonwebtoken, cookie-parser |
| Database | MongoDB Atlas |

## Running locally

1. Copy `.env.example` to `.env` and fill in your own MongoDB connection string and a long random `KEY` for signing tokens. Never commit `.env`.
2. Install and start the API (port 8005):

   ```bash
   npm install
   node app.js
   ```

3. Start the React client from its folder with `npm start` (port 3000).
