const express=require('express')
const router =express.Router();

const multer=require('multer');
const csv=require('csv-parser');
const fs=require('fs');

const Transaction = require('../transactions');
const Customer = require('../customers');
const calculateRisk = require('../utils/riskEngine');
const Alert = require('../alerts');

const storage = multer.diskStorage({
    destination: function(req, file, cb){
        cb(null, 'upload/');
    },

    filename: function(req, file, cb){
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

router.post('/upload', upload.single('file'), async(req, res) => {

console.log('Uploaded File Info:', req.file);

    const results = [];

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (data) => {
          results.push(data);
      })

     .on('end', async () => {

    try {

        const riskResults = [];

        for (const txn of results) {
            const existingTransaction = await Transaction.findOne({ transactionId: txn.transactionId });
            if (existingTransaction) {
                console.log(`Skipping duplicate transaction ${txn.transactionId}`);
                continue;
            }

            const savedTransaction = await Transaction.create(txn);

            const customer = await Customer.findOne({
                customerId: txn.customerId
            });

            if (!customer) {
                console.log("Customer not found");
                continue;
            }

            const customerTransactions = await Transaction.find({
                customerId: txn.customerId
            });

            const result = calculateRisk(
                customer,
                savedTransaction,
                customerTransactions
            );

            riskResults.push(result);
            console.log(result);

            const existingAlert = await Alert.findOne({
                transactionId: result.transactionId
            });

            if (!existingAlert && result.riskLevel === "High") {
                await Alert.create({
                    customerId: result.customerId,
                    transactionId: result.transactionId,
                    riskScore: result.riskScore,
                    riskLevel: result.riskLevel,
                    reasons: result.reasons
                });

                console.log("High Risk Alert Generated");
            }
        }
    fs.unlink(req.file.path, (err) => {
        if (err) console.log(err);
    });
        res.status(200).json({
            message: "File processed",
            risks: riskResults 
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});
});

module.exports = router;