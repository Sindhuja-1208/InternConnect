import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    internship: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Internship",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"], // CHANGED FROM "applied"
      default: "pending",
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    resume: String,
    skills: [String],
  },
  { timestamps: true }
);


applicationSchema.index({ internship: 1, student: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);
export default Application;