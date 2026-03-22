const mongoose = require("mongoose");

const bookedTicketSchema = new mongoose.Schema(
  {
    
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    trainId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "train-routes",
      required: true,
    },

    fromStation: {
      type: String,
      required: true,
      trim: true,
    },

    toStation: {
      type: String,
      required: true,
      trim: true,
    },

    distance: {
      type: Number,
      required: true,
      min: 0,
    },

    jTime: {
      type: Date,
      required: true,
    },

    
    jDate: {
      type: Date,
      required: true,
    },

  
    nop: {
      type: Number,
      required: true,
      min: 1,
    },

    trainRoute: {
      type: Number,
      required: true,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Unique ticket identifier (PNR-like)
    ticketId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    bookingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ["UPI", "CARD"],
      required: true,
    },
    status: {
      type: String,
      enum: ["CONFIRMED", "CANCELLED"],
      default: "CONFIRMED",
    },

  
    bookingDateTime: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("book-ticket", bookedTicketSchema);