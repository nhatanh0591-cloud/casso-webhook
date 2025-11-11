const express = require("express");
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Tạo cors
const corsOption = {
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    exposedHeaders: ['x-auth-token']
};

app.use(cors(corsOption));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/', require('./routes'));

// Endpoint not found
app.use(function (req, res, next) {
    res.status(404).json({
        code: 404,
        message: 'Endpoint not found'
    });
});

// Xử lí khi lỗi ở phía server
app.use(function (err, req, res, next) {
    console.error('Server error:', err);
    res.status(500).json({
        code: 500, 
        error: 'Something went wrong, please try again!'
    });
});

module.exports = app;