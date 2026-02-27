const Joi = require("joi");

const createTaskSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).required().messages({
    "string.empty": "Title is required",
    "string.min": "Title is required",
    "string.max": "Title must be at most 200 characters",
    "any.required": "Title is required",
  }),
  description: Joi.string().trim().min(1).max(1000).required().messages({
    "string.empty": "Description is required",
    "string.min": "Description is required",
    "string.max": "Description must be at most 1000 characters",
    "any.required": "Description is required",
  }),
  priority: Joi.string()
    .valid("Low", "Medium", "High")
    .required()
    .messages({
      "any.only": "Priority must be Low, Medium, or High",
      "any.required": "Priority is required",
    }),
  dueDate: Joi.date().iso().required().messages({
    "date.base": "Due date must be a valid date",
    "any.required": "Due date is required",
  }),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).messages({
    "string.empty": "Title cannot be empty",
    "string.max": "Title must be at most 200 characters",
  }),
  description: Joi.string().trim().min(1).max(1000).messages({
    "string.empty": "Description cannot be empty",
    "string.max": "Description must be at most 1000 characters",
  }),
  priority: Joi.string().valid("Low", "Medium", "High").messages({
    "any.only": "Priority must be Low, Medium, or High",
  }),
  status: Joi.string().valid("Pending", "Completed").messages({
    "any.only": "Status must be Pending or Completed",
  }),
  dueDate: Joi.date().iso().messages({
    "date.base": "Due date must be a valid date",
  }),
  isArchived: Joi.boolean().messages({
    "boolean.base": "isArchived must be a boolean",
  }),
})
  .min(1)
  .messages({
    "object.min": "At least one field must be provided for update",
  });

module.exports = { createTaskSchema, updateTaskSchema };
