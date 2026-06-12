const express = require("express");
const router = express.Router();
const Favourite = require("../models/Favourite");


// Add favourite
router.post("/:foodId", async (req, res) => {

    try {

        if (!req.session.user) {
            return res.status(401).json({
                success: false,
                message: "Not logged in"
            });
        }

        const userId = req.session.user._id;
        const foodId = req.params.foodId;

        const exists = await Favourite.findOne({
            userId,
            foodId
        });

        if (exists) {
            return res.json({
                success: false,
                message: "Already favourited"
            });
        }

        await Favourite.create({
            userId,
            foodId
        });

        res.json({
            success: true,
            message: "Added to favourites"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }

});


// Remove favourite
router.delete("/:foodId", async (req, res) => {

    try {

        if (!req.session.user) {
            return res.status(401).json({
                success: false
            });
        }

        const userId = req.session.user._id;
        const foodId = req.params.foodId;

        await Favourite.deleteOne({
            userId,
            foodId
        });

        res.json({
            success: true,
            message: "Removed from favourites"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false
        });
    }

});


// Check if favourite (for heart status)
router.get("/check/:foodId", async (req, res) => {

    try {

        if (!req.session.user) {
            return res.json({
                isFavourite: false
            });
        }

        const userId = req.session.user._id;
        const foodId = req.params.foodId;

        const fav = await Favourite.findOne({
            userId,
            foodId
        });

        res.json({
            isFavourite: !!fav
        });

    } catch (err) {
        console.error(err);
        res.json({
            isFavourite: false
        });
    }

});


// Get all favourites (FOR favourite.html)
router.get("/", async (req, res) => {

    try {

        if (!req.session.user) {
            return res.json([]);
        }

        const userId = req.session.user._id;

        const favourites = await Favourite.find({ userId })
            .populate("foodId"); 

        res.json(favourites);

    } catch (err) {
        console.error(err);
        res.status(500).json([]);
    }

});


module.exports = router;