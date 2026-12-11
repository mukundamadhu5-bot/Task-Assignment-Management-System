const mongoose = require('mongoose');

const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required.'],
      trim: true,
      minlength: [3, 'Task title must be at least 3 characters long.'],
      maxlength: [150, 'Task title cannot exceed 150 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Task description is required.'],
      trim: true,
      minlength: [5, 'Task description must be at least 5 characters long.'],
      maxlength: [2000, 'Task description cannot exceed 2000 characters.'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required.'],
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required.'],
      validate: {
        validator: function validateDeadlineNotBeforeStart(value) {
          if (!this.startDate || !value) return true;
          return value.getTime() >= this.startDate.getTime();
        },
        message: 'Task deadline cannot be earlier than the start date.',
      },
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigned member is required.'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator manager reference is required.'],
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: 'Priority must be Low, Medium, High, or Urgent.',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: 'Status must be Pending, In Progress, or Completed.',
      },
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ createdBy: 1, createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
module.exports.TASK_PRIORITIES = TASK_PRIORITIES;
module.exports.TASK_STATUSES = TASK_STATUSES;
