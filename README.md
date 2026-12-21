# FinalProject - Personal Book Tracker API

Postman documentation workspace: https://www.postman.com/ethangreen9-674273/workspace/project-workspace
render - render - https://finalproject-3z4w.onrender.com
A REST API that allows users to track books they want to read, are currently reading, or have completed.

What I used: 
Node.js
Express
Sequelize
SQLite
Jest
Supertest

Database:
Users
Books
ReadingLists

Setup:
Install dependencies

npm install

Create a .env file:

DB_NAME=booktracker.db
DB_TYPE=sqlite
NODE_ENV=development
PORT=3000

Set up and seed the database:

npm run setup

npm run seed

Start the server:

npm start

API Endpoints

Endpoint

Methods

/api/users

GET, POST

/api/users/:id

GET, PUT, DELETE

/api/books

GET, POST

/api/books/:id

GET, PUT, DELETE

/api/readinglists

GET, POST

/api/readinglists/:id

GET, PUT, DELETE

Testing

Run automated tests:

npm test

Documentation

Postman API Documentation

Future Updates

JWT authentication

Role-based authorization

Deployment
