const mongoose = require("mongoose");

const trainRouteSchema = new mongoose.Schema({
    fromStation: String,
    toStation:String,
    distance: Number,
    jTime:Date,
    trainRoute:Number,
    totalSeats: {
        type: Number,
        default: 100,
        min: 1
    },
    availableSeats: {
        type: Number,
        default: 100,
        min: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("train-routes", trainRouteSchema)