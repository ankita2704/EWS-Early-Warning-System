const calculateRisk = (customer, transaction, customerTransactions = []) => {

    let riskScore = 0;
    let reasons = [];

    if (transaction.amount > 100000) {
        riskScore += 30;
        reasons.push("Large transaction amount (> ₹1 lakh)");
    }

    const hour = new Date(transaction.timestamp).getHours();

    if (hour >= 0 && hour <= 4) {
        riskScore += 15;
        reasons.push("Odd time transaction (12 AM - 4 AM)");
    }

    const failedTransactions = customerTransactions.filter(
        t => t.status === "failed"
    );

    if (failedTransactions.length > 5) {
        riskScore += 20;
        reasons.push("More than 5 failed transactions");
    }

    if (transaction.amount > customer.monthlyIncome) {
        riskScore += 20;
        reasons.push("Transaction amount greater than monthly income");
    }

    if (
        transaction.transactionType === "debit" &&
        customer.currentBalance < 50000 &&
        transaction.amount >= 100000
    ) {
        riskScore += 20;
        reasons.push("Low balance with high withdrawal");
    }

    if (customer.loanOverdueDays > 90) {
        riskScore += 25;
        reasons.push("Loan overdue more than 90 days");
    }

    const previousLocations = customerTransactions.map(t => t.location);

    if (
        previousLocations.length > 0 &&
        !previousLocations.includes(transaction.location)
    ) {
        riskScore += 15;
        reasons.push("Transaction from a different location");
    }

    const today = new Date(transaction.timestamp).toDateString();

    const todayTransactions = customerTransactions.filter(t =>
        new Date(t.timestamp).toDateString() === today
    );

    if (todayTransactions.length >= 10) {
        riskScore += 20;
        reasons.push("More than 10 transactions in one day");
    }

    let riskLevel = "Low";

    if (riskScore >= 70) {
        riskLevel = "High";
    } else if (riskScore >= 40) {
        riskLevel = "Medium";
    }

    return {
        customerId: customer.customerId,
        transactionId: transaction.transactionId,
        riskScore,
        riskLevel,
        reasons
    };
};

module.exports = calculateRisk;

