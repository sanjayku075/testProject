const express = require('express');
const dotenv = require("dotenv");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");
const mongoose = require("mongoose");

mongoose.connect("mongodb://localhost:27017/testdb",{

}).then(()=>{
    console.log("Mongodb connected successfully")
})

dotenv.config();
const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
}));
app.use(helmet());
app.use(morgan("dev"));

const Port = process.env.PORT || 3000;

const userRoute = require("./routes/userRoute");
const adminRoute = require("./routes/adminRoute");

app.use(express.json());

app.use("/api/auth",userRoute);
app.use("/api/admin",adminRoute);


app.use((req, res) => {
    res.status(404).json({
      status: 'error',
      message: `Route ${req.originalUrl} not found`
    });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    status: 'error',
    message: 'Internal Server Error'
  });
});


app.listen(Port,()=>{
    console.log(`Server is running on port ${Port}`);
});