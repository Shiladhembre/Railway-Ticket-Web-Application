const mongoose = require("mongoose");

const dbConnect = async () => {
    try {
        const uri = process.env.MONGO_URI;

        if (!uri) {
            throw new Error("MONGO_URI not found in .env file");
        }

        await mongoose.connect(uri);

        console.log("✅ MongoDB Atlas Connected Successfully");
    } catch (error) {
        console.error("❌ Database connection error:", error.message);
        process.exit(1);
    }
};
console.log("MONGO_URI:", process.env.MONGO_URI);

module.exports = dbConnect;