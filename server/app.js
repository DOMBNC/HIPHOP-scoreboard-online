const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const mainRouter = require('./routes');

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }))

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, '../python_app/dist/uploads')));

app.use('/', mainRouter);

module.exports = app;