require('dotenv').config();

const express = require('express');
const path = require('path');
const app = express();
const cors = require('cors')

const db=require("./db");

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;

//Routes
const transactionRoutes=require('./routes/transactionRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const customerRoutes = require('./routes/customerRoutes');
const alertRoutes = require('./routes/alertRoutes');

app.use("/transaction",transactionRoutes);
app.use('/employee', employeeRoutes);
app.use('/customer', customerRoutes);
app.use('/alert', alertRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT,()=>{
    console.log(`Server is running on ${PORT}`);
})