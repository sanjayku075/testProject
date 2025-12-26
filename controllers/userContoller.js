const User = require("../models/user");
const UserWallet = require("../models/walletUser");
const AdmissionStudent = require("../models/admissionStudent");
const bcrypt = require("bcrypt");
const {signupSchema,loginSchema,admissionStudentSchema} = require("../validators/allValidator");
const {generateAccessToken, generateRefreshToken} = require("../utils/generateToken");
const { processReferralBenefits, ADMISSION_FEE, countDirectReferrals, isEligibleForBenefits, getOrCreateWallet } = require("../services/referralService");
exports.sinupUser = async (req,res)=>{
    try{
      const {erorr} = signupSchema.validate(req.body);
      if(erorr){
        return res.status(400).json(erorr.message[0]);
      }
      const {name,email,userType, password} = req.body;
      const emailExist = await User.findOne({email});
      if(emailExist){
        return res.status(400).json({status:0,message:"Email already exists"})
      }
      const hashedPasseword = await bcrypt.hash(password,10);
       const newUser = new User({
        name, email, userType,password:hashedPasseword
       });

       const savedUser = await newUser.save();
       return res.status(201).json({status:1,message:"User signed up successfully", data:savedUser});

    }catch(erorr){
        return res.status(500).json({status:0,message:"Internal server error"});
    }
}

exports.loginUser = async (req,res)=>{
  try{
   const {error} =loginSchema.validate(req.body); 
   if(error){
     return res.status(400).json({status:0, message:error.details[0].message});
   }
  const {email, password} = req.body;
  const emailExist =await User.findOne({email});
  if(!emailExist){
    return res.status(400).json({status:0,message:"User not found"});
  }
  const compPasseord = await bcrypt.compare(password,emailExist.password);
  if(!compPasseord){
    return res.status(400).json({status:0,message:"Invalid password"});
  }

  const accessToken = generateAccessToken(emailExist);
  const refreshToken = generateRefreshToken(emailExist);

  return res.status(200).json({
    status:1,
    message:"User login successfully",
    data: {
      accessToken,
      refreshToken,
      user: {
        id: emailExist._id,
        name: emailExist.name,
        email: emailExist.email,
        userType: emailExist.userType
      }
    }
  });

  }catch(erorr){
    console.log("erorr",erorr)
    return res.status(500).json({status:0,message:"Internal server error"});
  }
}


exports.admissionStudentByAagent = async (req,res)=>{
  try{
    const {error} = admissionStudentSchema.validate(req.body);
    if(error){
      return res.status(400).json({status:0, message: error.details[0].message});
    }
    
    const { studentName, email, admissionFees } = req.body; 
    const referralUserId = req.user.id;
    if (req.user.userType !== "agent") {
      return res.status(403).json({status:0, message: "Only agents can create admissions"});
    }
    
    const emailExist = await AdmissionStudent.findOne({email});
    if(emailExist){
      return res.status(400).json({status:0, message:"Student email already exists"});
    }
    
    const finalAdmissionFees = ADMISSION_FEE;
    
    const newStudent = new AdmissionStudent({
      studentName,
      email,
      admissionFees: finalAdmissionFees,
      referralUser: referralUserId
    });
    
    const savedStudent = await newStudent.save();

    const benefitsSummary = await processReferralBenefits(referralUserId);
    
    return res.status(201).json({
      status: 1,
      message: "Student admission created successfully",
      data: {
        student: savedStudent,
        referralBenefits: benefitsSummary
      }
    });  
  } catch(error){
    return res.status(500).json({status:0, message:"Internal server error"});
  }
}

exports.getAgentWallet = async (req, res) => {
  try {
    const agentId = req.user.id;
    
    if (req.user.userType !== "agent") {
      return res.status(403).json({status:0, message: "Only agents can view wallet"});
    }
    
    const wallet = await getOrCreateWallet(agentId);
    const directReferrals = await countDirectReferrals(agentId);
    const eligible = await isEligibleForBenefits(agentId);
    
    const referredStudents = await AdmissionStudent.find({ referralUser: agentId })
      .select("studentName email admissionFees createdAt");
    
    return res.status(200).json({
      status: 1,
      message: "Wallet information retrieved successfully",
      data: {
        wallet: wallet.wallet,
        directReferrals: directReferrals,
        eligibleForBenefits: eligible,
        referredStudents: referredStudents,
        maxBenefitLimit: 200,
        minDirectReferralsRequired: 2
      }
    });
  } catch(error) {
    return res.status(500).json({status:0, message:"Internal server error"});
  }
}
