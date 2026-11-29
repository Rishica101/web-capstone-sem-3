import Item from "../models/Item.js";
import Claim from "../models/Claim.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getTitleWords(title) {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(word => word.length > 2)
  );
}

export const listItems = asyncHandler(async (req, res) => {
  const {
    type,
    category,
    place,
    from,
    to,
    q,
    page = 1,
    limit = 12
  } = req.query;

  const filter = { status: "open" };

  if (["lost", "found"].includes(type)) filter.type = type;
  if (category) filter.category = new RegExp(escapeRegex(category), "i");
  if (place) filter.place = new RegExp(escapeRegex(place), "i");

  if (from || to) {
    filter.itemDate = {};
    if (from) filter.itemDate.$gte = new Date(`${from}T00:00:00.000Z`);
    if (to) filter.itemDate.$lte = new Date(`${to}T23:59:59.999Z`);
  }

  if (q) {
    const search = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { title: search },
      { description: search },
      { place: search }
    ];
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 12));
  const [items, total] = await Promise.all([
    Item.find(filter)
      .populate("owner", "name")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Item.countDocuments(filter)
  ]);

  res.json({
    success: true,
    items,
    total,
    page: safePage,
    pages: Math.max(1, Math.ceil(total / safeLimit))
  });
});

export const createItem = asyncHandler(async (req, res) => {
  const { title, description, type, category, place, itemDate, photoUrl, handoverPlace } =
    req.body;

  const item = await Item.create({
    title,
    description,
    type,
    category,
    place,
    itemDate,
    photoUrl,
    handoverPlace: type === "found" ? handoverPlace : "",
    owner: req.user._id
  });

  await item.populate("owner", "name");
  res.status(201).json({ success: true, item });
});

export const getItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id).populate("owner", "name");

  if (!item) {
    return res.status(404).json({ success: false, message: "Item not found" });
  }

  res.json({ success: true, item });
});

export const getMyItems = asyncHandler(async (req, res) => {
  const items = await Item.find({ owner: req.user._id })
    .populate("owner", "name")
    .sort({ createdAt: -1 });

  res.json({ success: true, items });
});

export const updateItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({ success: false, message: "Item not found" });
  }

  if (item.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Only the listing owner can edit this item"
    });
  }

  const allowed = [
    "title",
    "description",
    "category",
    "place",
    "itemDate",
    "photoUrl",
    "handoverPlace"
  ];

  for (const field of allowed) {
    if (field === "handoverPlace" && item.type !== "found") continue;
    if (req.body[field] !== undefined) item[field] = req.body[field];
  }

  await item.save();
  await item.populate("owner", "name");
  res.json({ success: true, item });
});

export const deleteMyItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({ success: false, message: "Item not found" });
  }

  if (item.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Only the listing owner can delete this item"
    });
  }

  await Claim.deleteMany({ item: item._id });
  await item.deleteOne();

  res.json({ success: true, message: "Listing deleted" });
});

export const getPossibleMatches = asyncHandler(async (req, res) => {
  const lostItem = await Item.findById(req.params.id);

  if (!lostItem) {
    return res.status(404).json({ success: false, message: "Item not found" });
  }

  if (lostItem.type !== "lost") {
    return res.status(400).json({
      success: false,
      message: "Possible matches are generated for lost listings"
    });
  }

  const start = new Date(lostItem.itemDate);
  start.setDate(start.getDate() - 7);
  const end = new Date(lostItem.itemDate);
  end.setDate(end.getDate() + 7);

  const candidates = await Item.find({
    _id: { $ne: lostItem._id },
    type: "found",
    status: "open",
    category: new RegExp(`^${escapeRegex(lostItem.category)}$`, "i"),
    itemDate: { $gte: start, $lte: end }
  })
    .populate("owner", "name")
    .sort({ itemDate: -1 })
    .limit(100);

  const lostWords = getTitleWords(lostItem.title);

  const matches = candidates
    .map(item => {
      const foundWords = getTitleWords(item.title);
      const sharedWords = [...lostWords].filter(word => foundWords.has(word));
      return { item, sharedWords };
    })
    .filter(match => match.sharedWords.length > 0)
    .sort((a, b) => b.sharedWords.length - a.sharedWords.length)
    .map(match => match.item);

  res.json({ success: true, matches });
});

export const getItemStats = asyncHandler(async (req, res) => {
  const stats = await Item.aggregate([
    { $match: { status: "open" } },
    {
      $group: {
        _id: { type: "$type", category: "$category" },
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    {
      $group: {
        _id: "$_id.type",
        categories: {
          $push: { category: "$_id.category", count: "$count" }
        },
        total: { $sum: "$count" }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  res.json({ success: true, stats });
});


