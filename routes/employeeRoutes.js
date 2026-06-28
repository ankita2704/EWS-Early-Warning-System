const express = require('express');
const router = express.Router();

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Employee = require('../employee');

router.post('/register', async (req, res) => {
    try {
        const { employeeId, name, username, email, password, role } = req.body;

        if (!employeeId || !name || !username || !email || !password) {
            return res.status(400).json({
                message: 'All required fields are needed'
            });
        }

        const existingEmployee = await Employee.findOne({
            $or: [
                { username: username.toLowerCase() },
                { email: email.toLowerCase() },
                { employeeId: employeeId }
            ]
        });

        if (existingEmployee) {
            return res.status(409).json({
                message: 'Employee already exists with this username, email, or employee ID'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const employee = new Employee({
            employeeId,
            name,
            username,
            email,
            password: hashedPassword,
            role: role || 'employee'
        });

        await employee.save();

        res.status(201).json({
            message: 'Employee registered successfully',
            employee: {
                employeeId: employee.employeeId,
                name: employee.name,
                username: employee.username,
                email: employee.email,
                role: employee.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Registration failed',
            error: error.message
        });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: 'Username and password are required'
            });
        }

        const employee = await Employee.findOne({
            username: username.toLowerCase()
        });

        if (!employee) {
            return res.status(401).json({
                message: 'Wrong credentials'
            });
        }

        const isPasswordMatch = await bcrypt.compare(
            password,
            employee.password
        );

        if (!isPasswordMatch) {
            return res.status(401).json({
                message: 'Wrong credentials'
            });
        }

        const token = jwt.sign(
            {
                employeeId: employee.employeeId,
                role: employee.role
            },
            process.env.JWT_SECRET || 'ews_secret_key_123',
            {
                expiresIn: '1d'
            }
        );

        res.status(200).json({
            message: 'Login successful',
            token: token,
            employee: {
                employeeId: employee.employeeId,
                name: employee.name,
                username: employee.username,
                email: employee.email,
                role: employee.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Login failed',
            error: error.message
        });
    }
});

module.exports = router;