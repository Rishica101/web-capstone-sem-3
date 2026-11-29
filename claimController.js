import Claim from "../models/Claim.js";
import Item from "../models/Item.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createClaim = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({ success: false, message: "Item not found" });
  }

  if (item.type !== "found") {
    return res.status(400).json({
      success: false,
      message: "Claims can only be submitted on found items"
    });
  }

  if (item.status !== "open") {
    return res.status(400).json({
      success: false,
      message: "This item is no longer available to claim"
    });
  }

  if (item.owner.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: "You cannot claim your own listing"
    });
  }

  const claim = await Claim.create({
    item: item._id,
    requester: req.user._id,
    message
  });

  await claim.populate("requester", "name email");
  res.status(201).json({ success: true, claim });
});

export const getMyClaims = asyncHandler(async (req, res) => {
  const claims = await Claim.find({ requester: req.user._id })
    .populate({
      path: "item",
      select: "title type category place handoverPlace itemDate status owner",
      populate: { path: "owner", select: "name email" }
    })
    .sort({ createdAt: -1 });

  // Reveal the poster's contact details only after they approve this claim.
  const safeClaims = claims.map(claim => {
    const record = claim.toObject();
    if (record.status !== "approved" && record.item?.owner) {
      delete record.item.owner.email;
    }
    return record;
  });

  res.json({ success: true, claims: safeClaims });
});

export const getClaimsForMyItems = asyncHandler(async (req, res) => {
  const ownedItems = await Item.find({ owner: req.user._id }).select("_id");
  const claims = await Claim.find({
    item: { $in: ownedItems.map(item => item._id) }
  })
    .populate("item", "title type status")
    .populate("requester", "name email")
    .sort({ createdAt: -1 });

  res.json({ success: true, claims });
});

export const decideClaim = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Status must be "approved" or "rejected"'
    });
  }

  const claim = await Claim.findById(req.params.claimId).populate("item");

  if (!claim) {
    return res.status(404).json({ success: false, message: "Claim not found" });
  }

  if (!claim.item) {
    return res.status(404).json({ success: false, message: "Item not found" });
  }

  if (claim.item.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Only the item owner can decide this claim"
    });
  }

  if (claim.status !== "pending") {
    return res.status(400).json({
      success: false,
      message: "This claim has already been decided"
    });
  }

  if (claim.item.status !== "open") {
    return res.status(400).json({
      success: false,
      message: "This item has already been resolved"
    });
  }

  claim.status = status;
  claim.decidedAt = new Date();
  await claim.save();

  if (status === "approved") {
    claim.item.status = "resolved";
    await claim.item.save();

    await Claim.updateMany(
      {
        item: claim.item._id,
        _id: { $ne: claim._id },
        status: "pending"
      },
      { $set: { status: "rejected", decidedAt: new Date() } }
    );
  }

  await claim.populate("requester", "name email");

  res.json({ success: true, claim });
});


