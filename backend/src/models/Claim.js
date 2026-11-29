import mongoose from "mongoose";

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
      index: true
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    message: {
      type: String,
      required: [true, "A claim message is required"],
      trim: true,
      minlength: [10, "Please provide at least 10 characters"],
      maxlength: [600, "Message cannot exceed 600 characters"]
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true
    },
    decidedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// One claim per user per item.
claimSchema.index({ item: 1, requester: 1 }, { unique: true });

export default mongoose.model("Claim", claimSchema);
