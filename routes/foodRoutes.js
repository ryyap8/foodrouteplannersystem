const express = require("express");
const router = express.Router();
const Food = require("../models/Food");


// GET all foods from MongoDB
router.get("/foods", async (req, res) => {
    try {
        const foods = await Food.find();
        res.json(foods);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get("/foods/:id", async (req, res) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food) {
            return res.status(404).json({ error: "Food not found" });
        }

        res.json(food);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;