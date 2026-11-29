import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Item title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"]
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1500, "Description cannot exceed 1500 characters"]
    },
    type: {
      type: String,
      enum: ["lost", "found"],
      required: true,
      index: true
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      maxlength: [50, "Category cannot exceed 50 characters"],
      index: true
    },
    place: {
      type: String,
      required: [true, "Place is required"],
      trim: true,
      maxlength: [100, "Place cannot exceed 100 characters"],
      index: true
    },
    handoverPlace: {
      type: String,
      trim: true,
      maxlength: [120, "Handover place cannot exceed 120 characters"],
      default: ""
    },
    itemDate: {
      type: Date,
      required: [true, "Date is required"],
      index: true
    },
    photoUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: value => !value || /^https?:\/\//i.test(value),
        message: "Photo URL must start with http:// or https://"
      }
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open",
      index: true
    }
  },
  { timestamps: true }
);

// Supports common browse and filter queries.
itemSchema.index({ type: 1, category: 1, itemDate: -1, status: 1 });

// Supports keyword search across the listing's title, description, and place.
itemSchema.index({ title: "text", description: "text", place: "text" });

export default mongoose.model("Item", itemSchema);

