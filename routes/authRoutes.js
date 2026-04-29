const express = require("express");
const router = express.Router();
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

router.post("/register", async (req, res) =>
{
    try{
        const {name, email, password } = req.body;
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json( "User already exists");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({name, email, password: hashedPassword });
        await user.save();
        res.json("User registered");
    }catch (error){
        res.status(500).json(error.message );
    }
});

router.post("/login", async (req, res) =>{
    try{
        const { email, password } = req.body;
        const user = await User.findOne({email});

        if(!user){
            return res.status(400).json("User not found ");
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json("Wrong password ");
        }

        const token = jwt.sign(
            {userId: user._id},
            process.env.JWT_SECRET,
            {expiresIn: "7d"}
        );

        res.json({
            token, user: {name: user.name, email: user.email}
        });
    }catch(error){
        res.status(500).json(error.message);
    }
});

const auth = require("../middleware/authMiddleware");

router.get("/profile", auth, async (req, res) =>{
    const user = await User.findById(req.user.userId).select("-password");
    res.json(user);
});

module.exports = router;

        /*if(user.password !== password){
            return res.status(400).json({message: "Wrong Password "});
        }

        res.json({message: "Login successful"});
    }catch(error){
        console.error(error);
        res.status(500).json({message: error.message});
    }
    
});

module.exports = router;*/
