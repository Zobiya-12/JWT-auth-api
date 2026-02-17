require("dotenv").config();
const express = require("express"); const app = express();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("./config/db");
const User = require("./models/User");
const auth = require("./middleware/auth");
app.use(express.json());
//Start server
app.listen(3000, () => {
    console.log("Server running on port http://localhost:3000");
});
app.post("/register", async (req, res) => {
    try {
        const {username, password} = req.body;
        const existingUser = await User.findOne({username});
        if(existingUser){
            return res.status(400).json({message: "User already exists"});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({username, password: hashedPassword});
        await user.save();
        res.status(201).json({message: "User registered successfully" });
    } catch (error){
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
});
const SECRET_KEY = process.env.SECRET_KEY; // Store this securely in environment variables ;
app.post("/login", async (req, res) => {
    try {
        const {username, password} = req.body;
        const user = await User.findOne({username});
        if(!user){
            return res.status(400).json({message: "Invalid credentials"});
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({message: "Invalid credentials"});
        }
        const token = jwt.sign({userId: user._id}, SECRET_KEY, {expiresIn: "1h"});
        res.json({token});
    } catch (error){
        res.status(500).json({
            message: "Server error", error: error.message
        });
    }   
});
app.get("/profile", auth, (req, res) => {
    res.json({
        message: "You accessed protected profile API!",
        userData: {
            userId: req.user.userId,
            username: req.user.username
        }
    });

});
//get- to get something from existing data
//post- to create something new
//put- to update something existing
//delete- to delete something existing
