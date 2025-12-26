const express = require("express");

const router = express.Router();

const {sinupUser,loginUser,admissionStudentByAagent, getAgentWallet} = require("../controllers/userContoller");
const {authMiddleware} = require("../middleware/auth");
const { roleAuthorization } = require("../middleware/roleAuthorization");
router.post("/signup",sinupUser);
router.post("/login",loginUser);
router.post("/admissionStudentByAagent",authMiddleware, roleAuthorization("agent"), admissionStudentByAagent);
router.get("/agent/wallet", authMiddleware, roleAuthorization("agent"), getAgentWallet);

module.exports= router;

