const express = require("express");
const router = express.Router();
const Item = require("../models/Item");
const auth = require("../middleware/auth");

// Get all items for a user
router.get("/", auth, async (req, res) => {
  try {
    const items = await Item.find({ user: req.user.user.id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

// Add a new item
router.post("/", auth, async (req, res) => {
  const { name, description, quantity, price } = req.body;

  try {
    const newItem = new Item({
      name,
      description,
      quantity,
      price,
      user: req.user.user.id,
    });

    const item = await newItem.save();
    res.json(item);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

// Update an item
router.put("/:id", auth, async (req, res) => {
  const { name, description, quantity, price } = req.body;

  // Build item object
  const itemFields = {};
  if (name) itemFields.name = name;
  if (description) itemFields.description = description;
  if (quantity) itemFields.quantity = quantity;
  if (price) itemFields.price = price;

  try {
    let item = await Item.findById(req.params.id);

    // Check if item exists
    if (!item) return res.status(404).json({ msg: "Item not found" });

    // Check if user owns the item
    if (item.user.toString() !== req.user.user.id) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    // Update item
    item = await Item.findByIdAndUpdate(req.params.id, { $set: itemFields }, { new: true });

    res.json(item);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

// Delete an item
router.delete("/:id", auth, async (req, res) => {
  try {
    let item = await Item.findById(req.params.id);

    // Check if item exists
    if (!item) return res.status(404).json({ msg: "Item not found" });

    // Check if user owns the item
    if (item.user.toString() !== req.user.user.id) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    // Replace findByIdAndRemove with findByIdAndDelete
    await Item.findByIdAndDelete(req.params.id);

    res.json({ msg: "Item removed" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error" });
  }
});

// Get a specific item
router.get("/:id", auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    // Check if item exists
    if (!item) return res.status(404).json({ msg: "Item not found" });

    // Check if user owns the item
    if (item.user.toString() !== req.user.user.id) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    res.json(item);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

module.exports = router;
