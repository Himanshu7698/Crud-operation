const express = require('express');
const { getAllJobs, updateJob, deleteJob, createJob, getJobById } = require('../controllers/JobController');
const { Registration } = require('../controllers/RegistrationContollers');
const { Login } = require('../controllers/LoginController');
const route = express.Router();
const upload = require("../middleware/upload");
const auth = require("../middleware/UserAuth");

// Register
route.post('/register', Registration);

// Login
route.post('/login', Login);

route.post("/job", auth, upload.single("companyLogo"), createJob);
route.get('/job', auth, getAllJobs);
route.get('/job/:id',auth, getJobById);
route.put('/job/:id',auth, upload.single("companyLogo"), updateJob);
route.delete('/job/:id',auth, deleteJob);

module.exports = route;