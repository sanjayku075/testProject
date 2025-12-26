const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({ 
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
    },
    userType:{
        type: String,
        enum: ["user", "admin", "agent"],
        default: "user",
    },
    password:{
       type:String,
    },
    parentAgent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    }

})

module.exports = mongoose.models.User || mongoose.model("User",userSchema);