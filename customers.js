const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    customerId:{
        type:String,
        required:true,
        unique:true
    },
    name:{
        type:String,
        required:true
    },
    accountNumber:{
        type:Number,
        required:true,
        unique:true
    },
    phoneNumber:{
        type:Number,
        required:true,
        unique:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    address:{
        type:String,
        required:true
    },
    accountType:{
        type:String,
        enum:['savings','current','salary'],
        required:true
    },
    currentBalance:{
        type:Number,
        required:true
    },
    monthlyIncome:{
        type:Number,
        required:true
    },
    loan:{
        type:Boolean,
        required:true
    },
    loanOverdueDays: {
    type: Number,
    default: 0
},
    KYC:{
        type:String,
        enum:['Verified','Pending','Rejected'],
        required:true
    }
})

const customer=mongoose.model('customer',customerSchema);
module.exports=customer;
