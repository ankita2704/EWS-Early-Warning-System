const mongoose=require('mongoose');

const mongoURL = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ews";

mongoose.connect(mongoURL);

const db = mongoose.connection;

db.on('connected',()=>{
    console.log("connected to mongoDB server");
});

db.on('error',(err)=>{
    console.log("mongoDB connection error",err);
});

db.on('disconnectd',()=>{
    console.log("Disconnected to mongoDB server");
});

module.exports=db;