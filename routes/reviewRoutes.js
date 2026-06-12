const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Food = require("../models/Food");


// Post review
router.post("/", async (req, res) => {
    try {

        if (!req.session.user) {
            return res.status(401).json({ message: "Not logged in" });
        }

        const { foodId, rating, comment } = req.body;

        const review = new Review({
            foodId,
            userId: req.session.user._id,
            rating,
            comment
        });


        await review.save();

        const reviews = await Review.find({ foodId });

        let sum = 0;
        reviews.forEach(r => sum += Number(r.rating));

        const avg = reviews.length ? sum / reviews.length : 0;

        await Food.findByIdAndUpdate(foodId, {
            averageRating: avg,
            totalRatings: reviews.length
        });

        res.json({ message: "Review added successfully" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get reviews
router.get("/:foodId", async (req, res) => {
    try {

        const reviews = await Review.find({ foodId: req.params.foodId })
            .populate("userId", "username");

        res.json(reviews);

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;