const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema({

    name: String,
    priceRange: String,
    location: String,
    fullAddress: String,
    googleMapsLink: String,
    cuisine: String,
    category: String,
    description: String,
    culturalInfo: String,
    image: String,
    
    averageRating: {
        type: Number,
        default: 0
    },

    totalRatings: {
        type: Number,
        default: 0
    },

    openingHours: {
        type: String,
        default: "Not available"
    }
});

module.exports = mongoose.model("Food", foodSchema);