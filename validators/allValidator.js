const Joi = require("joi");

const signupSchema = Joi.object({
    name:Joi.string().required().messages({
        'string.empty': 'Name is required',
        'any.required': 'Name is required'
    }),
    email:Joi.string().required().messages({
        'string.empty': 'Email is required',
        'any.required': 'Email is required'
    }),
    userType:Joi.string().required().messages({
        'string.empty': 'User type is required',
        'any.required': 'User type is required'
    }),
    password:Joi.string().required().messages({
        'string.empty': 'Password is required',
        'any.required': 'Password is required'
    })
})

const loginSchema = Joi.object({
  email:Joi.string().required().messages({
    'string.empty': 'Email is required',
    'any.required': 'Email is required'
  }),
  password:Joi.string().required().messages({
    'string.empty': 'Password is required',
    'any.required': 'Password is required'
  })
})

const admissionStudentSchema = Joi.object({
  studentName:Joi.string().required().messages({
    'string.empty': 'Student name is required',
    'any.required': 'Student name is required'
  }),
  email:Joi.string().required().messages({
    'string.empty': 'Email is required',
    'any.required': 'Email is required'
  }),
  admissionFees:Joi.number().optional().messages({
    'number.base': 'Admission fees must be a number'
  })
})

const createAgentSchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'Name is required',
    'any.required': 'Name is required'
  }),
  email: Joi.string().email().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  }),
  password: Joi.string().min(6).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 6 characters long',
    'any.required': 'Password is required'
  }),
  parentAgent: Joi.string().optional().messages({
    'string.base': 'Parent agent ID must be a string'
  })
})

const updateAgentSchema = Joi.object({
  name: Joi.string().optional().messages({
    'string.base': 'Name must be a string'
  }),
  email: Joi.string().email().optional().messages({
    'string.email': 'Please provide a valid email address'
  }),
  password: Joi.string().min(6).optional().messages({
    'string.min': 'Password must be at least 6 characters long'
  })
})

module.exports ={
  signupSchema,
  loginSchema,
  admissionStudentSchema,
  createAgentSchema,
  updateAgentSchema
}