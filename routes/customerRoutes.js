const express = require('express');
const router = express.Router();

const Customer = require('../customers');

console.log("Customer Routes Loaded");

router.post('/add', async (req, res) => {

    try {

        const customer = new Customer(req.body);

        await customer.save();

        res.status(201).json({
            message: "Customer added successfully",
            customer
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});

router.get('/', async (req, res) => {

    try {

        const customers = await Customer.find();

        res.status(200).json(customers);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});

router.get('/:customerId', async (req, res) => {

    try {

        const customer = await Customer.findOne({
            customerId: req.params.customerId
        });

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json(customer);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});

router.put('/:customerId', async (req, res) => {

    try {

        const customer = await Customer.findOneAndUpdate(
            {
                customerId: req.params.customerId
            },
            req.body,
            {
                new: true
            }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer updated successfully",
            customer
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});

router.delete('/:customerId', async (req, res) => {

    try {

        const customer = await Customer.findOneAndDelete({
            customerId: req.params.customerId
        });

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});

module.exports = router;