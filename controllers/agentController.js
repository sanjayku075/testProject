const User = require("../models/user");
const bcrypt = require("bcrypt");
const { createAgentSchema, updateAgentSchema } = require("../validators/allValidator");
const mongoose = require("mongoose");

exports.createAgent = async (req, res) => {
  try {
    const { error } = createAgentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ status: 0, message: error.details[0].message });
    }

    const { name, email, password, parentAgent } = req.body;

    const emailExist = await User.findOne({ email });
    if (emailExist) {
      return res.status(400).json({ status: 0, message: "Email already exists" });
    }

    // Validate parent agent if provided
    let parentAgentId = null;
    if (parentAgent) {
      if (!mongoose.Types.ObjectId.isValid(parentAgent)) {
        return res.status(400).json({ status: 0, message: "Invalid parent agent ID" });
      }
      
      const parentAgentDoc = await User.findOne({ _id: parentAgent, userType: "agent" });
      if (!parentAgentDoc) {
        return res.status(400).json({ status: 0, message: "Parent agent not found or is not an agent" });
      }
      
      parentAgentId = parentAgent;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAgent = new User({
      name,
      email,
      password: hashedPassword,
      userType: "agent",
      parentAgent: parentAgentId
    });

    const savedAgent = await newAgent.save();
    
    const agentResponse = savedAgent.toObject();
    delete agentResponse.password;

    return res.status(201).json({
      status: 1,
      message: "Agent created successfully",
      data: agentResponse
    });
  } catch (error) {
    console.log("error", error);
    return res.status(500).json({ status: 0, message: "Internal server error" });
  }
};

exports.getAllAgents = async (req, res) => {
  try {
    const agents = await User.find({ userType: "agent" }).select("-password");
    
    return res.status(200).json({
      status: 1,
      message: "Agents fetched successfully",
      data: agents
    });
  } catch (error) {
    console.log("error", error);
    return res.status(500).json({ status: 0, message: "Internal server error" });
  }
};

exports.getAgentById = async (req, res) => {
  try {
    const { id } = req.params;

    const agent = await User.findOne({ _id: id, userType: "agent" }).select("-password");
    
    if (!agent) {
      return res.status(404).json({ status: 0, message: "Agent not found" });
    }

    return res.status(200).json({
      status: 1,
      message: "Agent fetched successfully",
      data: agent
    });
  } catch (error) {
    console.log("error", error);
    return res.status(500).json({ status: 0, message: "Internal server error" });
  }
};

exports.updateAgent = async (req, res) => {
  try {
    const { error } = updateAgentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ status: 0, message: error.details[0].message });
    }

    const { id } = req.params;
    const { name, email, password } = req.body;

    const agent = await User.findOne({ _id: id, userType: "agent" });
    if (!agent) {
      return res.status(404).json({ status: 0, message: "Agent not found" });
    }

    if (email && email !== agent.email) {
      const emailExist = await User.findOne({ email });
      if (emailExist) {
        return res.status(400).json({ status: 0, message: "Email already exists" });
      }
      agent.email = email;
    }

    if (name) agent.name = name;
    if (password) {
      agent.password = await bcrypt.hash(password, 10);
    }

    const updatedAgent = await agent.save();
    
    const agentResponse = updatedAgent.toObject();
    delete agentResponse.password;

    return res.status(200).json({
      status: 1,
      message: "Agent updated successfully",
      data: agentResponse
    });
  } catch (error) {
    console.log("error", error);
    return res.status(500).json({ status: 0, message: "Internal server error" });
  }
};

exports.deleteAgent = async (req, res) => {
  try {
    const { id } = req.params;

    const agent = await User.findOne({ _id: id, userType: "agent" });
    if (!agent) {
      return res.status(404).json({ status: 0, message: "Agent not found" });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      status: 1,
      message: "Agent deleted successfully"
    });
  } catch (error) {
    console.log("error", error);
    return res.status(500).json({ status: 0, message: "Internal server error" });
  }
};

