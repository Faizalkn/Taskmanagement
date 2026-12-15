
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed"],
            default: "Pending"
        },

        color: {
            type: String,
            default: "#FFF3B0"
        },

        category: {
            type: String,
            default: "General",
            trim: true
        },

        dueDate: {
            type: Date,
            required: true
        },

        repeat: {
            type: String,
            enum: ["None", "Daily", "Weekly", "Monthly"],
            default: "None"
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Task", taskSchema);
