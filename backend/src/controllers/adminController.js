import Claim from "../models/Claim.js";
import Item from "../models/Item.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listAllItems = asyncHandler(async (req, res) => {
  const items = await Item.find()
    .populate("owner", "name email")
    .sort({ createdAt: -1 });

  res.json({ success: true, items });
});

export const removeItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Item not found"
    });
  }

  await Claim.deleteMany({ item: item._id });
  await item.deleteOne();

  res.json({
    success: true,
    message: "Listing and related claims removed"
  });
});
