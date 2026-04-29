const express = require("express");
const cors = require("cors");
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected Successfully"))
.catch((err) => console.error("MongoDB Connection Failed:", err));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/pets", require("./routes/petRoutes"));

app.get("/", (req,res)=>{
    res.send("Backend running...");
})

// TEMPORARY: Test route to force database creation
/*app.get("/test-db", async (req, res) => {
    try {
        const User = require("./models/User"); // Ensure path is correct
        const testUser = new User({
            name: "Test Admin",
            email: "admin@test.com",
            password: "password123",
            role: "admin"
        });
        await testUser.save();
        res.send("✅ Test user saved! Check Compass now.");
    } catch (err) {
        res.status(500).send("❌ Error: " + err.message);
    }
});*/

app.listen(5000, () => {
    console.log("Server running on port 5000");
});