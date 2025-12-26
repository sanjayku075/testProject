const mongoose = require('mongoose');

const admissionStudentSchema = new mongoose.Schema({ 
    studentName:{
        type:String,
        required:true
    },
    email:{
        type:String,
    },
    referralUser:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"User"
    },
    admissionFees:{
        type:Number,
        max:1000
    }
})

module.exports = mongoose.model("admissionStudent",admissionStudentSchema);