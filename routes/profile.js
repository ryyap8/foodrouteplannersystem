const express = require("express");
const router = express.Router();
const User = require("../models/User");


// Update profile
router.put("/updateProfile", async (req, res) => {

    try {

        if (!req.session.user || !req.session.user._id) {
            return res.json({
                success: false,
                message: "Please login first"
            });
        }

        const { username, bio } = req.body;

        if (!username || username.trim() === "") {
            return res.json({
                success: false,
                message: "Username cannot be empty"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.session.user._id,
            { username, bio },
            {
                returnDocument: "after"
            }
        );

        if (!updatedUser) {
            return res.json({
                success: false,
                message: "User not found"
            });
        }

        // update session
        req.session.user.username = updatedUser.username;
        req.session.user.bio = updatedUser.bio;

        res.json({
            success: true,
            user: updatedUser
        });

    } catch (error) {
        console.log(error);
        res.json({
            success: false,
            message: "Update failed"
        });
    }

});

module.exports = router;