const mongoose=require('mongoose');
const transactionSchema = new mongoose.Schema({
    transactionId:{
        type:String,
        required:true,
        unique:true
    },
    customerId:{
        type:String,
        required:true
    },
    amount:{
        type:Number,
        required:true
    },
    transactionType:{
        type:String,
        enum:['Deposit','Withdrawal','Transfer'],
        required:true
    },
    location:{
        type:String,
        required:true
    },
    device:{
        type:String
    },
    timeStamp:{
        type:Date,
        required:true
    },
    status:{
        type:String,
        required:true,
        enum:['success','failed']
    }
})

const transaction=mongoose.model('transaction',transactionSchema);
module.exports=transaction;