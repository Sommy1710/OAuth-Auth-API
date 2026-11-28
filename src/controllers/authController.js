import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../modules/auth/user.schema.js";
import {config} from "dotenv"
config()

//generate JWT
const generateToken = (userId) => {
    return jwt.sign(
        {id: userId},
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN || "id"}
    );
};

// register with email and password
export const register = async (req, res) => {
    try {
        const {name, email, password} = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required",
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "password must be at least 8 characters",
            });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail,
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered",
            });
        }
        // hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            provider: "local",
        });

        const token = generateToken(user._id);

        return res.status(201).json({
            message: "account created successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                provider: user.provider,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email is already registered",
            });
        }

        return res.status(500).json({
            message: "registration failed",
            error: error.message,
        });
    }
};

//login with email and password 
export const login = async (req, res) => {
    try {
        const {email, password} = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "email and password are required",
            });
        }
        const user = await User.findOne({
            email: email.trim().toLowerCase(),
        }).select("+password");

        if (!user || !user.password) {
            return res.status(401).json({
                message: "invalid  email or password",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password, user.password
        );
        if (!isPasswordValid) {
            return res.status(401).json({
                message: "invalid email or password",
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            message: "login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                provider: user.provider,
            },
        });
    } catch (error) {
        return res.status(500).json({
            message: "login failed",
            error: error.message,
        });
    }
};

export const googleCallback = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                message: "Google authentication failed",
            });
        }

        const token = generateToken(req.user._id);

        return res.status(200).json({
            message: "google authentication successful",
            token,
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                provider: req.user.provider,
            },
        });
    } catch (error) {
        return res.status(500).json({
            message: "Google authentication failed",
            error: error.message,
        });
    }
};