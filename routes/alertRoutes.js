const express = require('express');
const router = express.Router();

const Alert = require('../alerts');

router.get('/', async (req, res) => {
    try {
        const alerts = await Alert.find().sort({ createdAt: -1 });
        res.status(200).json(alerts);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to load alerts',
            error: error.message
        });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(req.params.id, req.body, { new: true });

        if (!alert) {
            return res.status(404).json({ message: 'Alert not found' });
        }

        res.status(200).json({
            message: 'Alert updated successfully',
            alert
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update alert',
            error: error.message
        });
    }
});


module.exports = router;
