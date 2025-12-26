const mongoose = require('mongoose');


const userWalletSchema = new mongoose.Schema({ 
    user:{
      type: mongoose.Schema.Types.ObjectId,
      ref:"User"
    },
    wallet:{
        type: Number,
        default: 0,
        required:true
    },
})

module.exports = mongoose.model("UserWallet",userWalletSchema);