const express = require("express");
const router = express.Router();

const { createAgent, getAllAgents, getAgentById, updateAgent, deleteAgent } = require("../controllers/agentController");
const { authMiddleware } = require("../middleware/auth");
const { roleAuthorization } = require("../middleware/roleAuthorization");

router.post("/agents",authMiddleware, roleAuthorization("admin"), createAgent);
router.get("/agents", authMiddleware, roleAuthorization("admin"), getAllAgents);
router.get("/agents/:id", authMiddleware, roleAuthorization("admin"), getAgentById);
router.put("/agents/:id", authMiddleware, roleAuthorization("admin"), updateAgent);
router.delete("/agents/:id", authMiddleware, roleAuthorization("admin"), deleteAgent);

module.exports = router;

