const User = require("../models/user");
const UserWallet = require("../models/walletUser");
const AdmissionStudent = require("../models/admissionStudent");

// Referral benefit percentages for each level
const REFERRAL_PERCENTAGES = {
  1: 0.05, // 5%
  2: 0.04, // 4%
  3: 0.03, // 3%
  4: 0.02  // 2%
};

const ADMISSION_FEE = 1000;
const MAX_BENEFIT_LIMIT = 200;
const MIN_DIRECT_REFERRALS = 2;

/**
 * Get the referral chain up to 4 levels
 * @param {String} agentId - The ID of the agent who directly referred the student
 * @returns {Array} - Array of agent IDs in the referral chain (up to 4 levels)
 */
async function getReferralChain(agentId) {
  const chain = [];
  let currentAgentId = agentId;
  let level = 1;

  while (currentAgentId && level <= 4) {
    const agent = await User.findById(currentAgentId);
    if (!agent || agent.userType !== "agent") {
      break;
    }
    
    chain.push({
      agentId: currentAgentId,
      level: level
    });

    // Move to parent agent
    if (agent.parentAgent) {
      currentAgentId = agent.parentAgent;
      level++;
    } else {
      break;
    }
  }

  return chain;
}

async function countDirectReferrals(agentId) {
  return await AdmissionStudent.countDocuments({ referralUser: agentId });
}

/**
 * Check if agent is eligible to receive referral benefits
 * @param {String} agentId - The agent ID
 * @returns {Boolean} - True if eligible
 */
async function isEligibleForBenefits(agentId) {
  const directReferrals = await countDirectReferrals(agentId);
  return directReferrals >= MIN_DIRECT_REFERRALS;
}

/**
 * Calculate referral benefit for a specific level
 * @param {Number} level - The level in the referral chain (1-4)
 * @returns {Number} - The benefit amount
 */
function calculateLevelBenefit(level) {
  const percentage = REFERRAL_PERCENTAGES[level] || 0;
  return ADMISSION_FEE * percentage;
}

/**
 * Get or create wallet for an agent
 * @param {String} agentId - The agent ID
 * @returns {Object} - The wallet document
 */
async function getOrCreateWallet(agentId) {
  let wallet = await UserWallet.findOne({ user: agentId });
  
  if (!wallet) {
    wallet = new UserWallet({
      user: agentId,
      wallet: 0
    });
    await wallet.save();
  }
  
  return wallet;
}

/**
 * Apply benefit to agent's wallet with 200 limit
 * @param {String} agentId - The agent ID
 * @param {Number} benefitAmount - The benefit amount to add
 * @returns {Object} - Updated wallet info
 */
async function applyBenefitToWallet(agentId, benefitAmount) {
  const wallet = await getOrCreateWallet(agentId);
  
  // Calculate new total
  const newTotal = wallet.wallet + benefitAmount;
  
  // Apply 200 limit
  const finalAmount = Math.min(newTotal, MAX_BENEFIT_LIMIT);
  const actualBenefit = finalAmount - wallet.wallet;
  
  wallet.wallet = finalAmount;
  await wallet.save();
  
  return {
    wallet,
    actualBenefit,
    totalBenefit: finalAmount,
    isCapped: newTotal > MAX_BENEFIT_LIMIT
  };
}

/**
 * Process referral benefits for a new admission
 * @param {String} directAgentId - The agent who directly referred the student
 * @returns {Object} - Summary of benefits distributed
 */
async function processReferralBenefits(directAgentId) {
  const referralChain = await getReferralChain(directAgentId);
  const benefitsSummary = [];

  for (const { agentId, level } of referralChain) {
    // Check eligibility for this agent
    const isEligible = await isEligibleForBenefits(agentId);
    
    if (!isEligible) {
      benefitsSummary.push({
        agentId,
        level,
        eligible: false,
        reason: `Agent has less than ${MIN_DIRECT_REFERRALS} direct referrals`,
        benefit: 0
      });
      continue;
    }

    // Calculate benefit for this level
    const calculatedBenefit = calculateLevelBenefit(level);
    
    // Apply benefit to wallet (with 200 limit)
    const walletResult = await applyBenefitToWallet(agentId, calculatedBenefit);
    
    benefitsSummary.push({
      agentId,
      level,
      eligible: true,
      calculatedBenefit,
      actualBenefit: walletResult.actualBenefit,
      totalWallet: walletResult.totalBenefit,
      isCapped: walletResult.isCapped
    });
  }

  return benefitsSummary;
}

module.exports = {
  processReferralBenefits,
  getReferralChain,
  countDirectReferrals,
  isEligibleForBenefits,
  calculateLevelBenefit,
  getOrCreateWallet,
  applyBenefitToWallet,
  ADMISSION_FEE,
  MAX_BENEFIT_LIMIT,
  MIN_DIRECT_REFERRALS,
  REFERRAL_PERCENTAGES
};

