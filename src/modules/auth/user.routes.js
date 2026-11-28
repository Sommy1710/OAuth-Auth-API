import express from "express";
import passport from "passport";
import {register, login, googleCallback} from './../../controllers/authController.js';
import authMiddleware from "../../app/middleware/authMiddleware.js";

const router = express.Router();

//traditional authentication
router.post("/register", register);
router.post("/login", login);

// google OAuth
router.get("/google", passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
}));

router.get(
    "/google/callback",
    passport.authenticate("google", {
        session: false,
        failureRedirect: "/api/auth/google/failed",
    }),
    googleCallback
);

router.get("/google/failed", (req, res) => {
    res.status(401).json({
        message: "Google authentication failed or was cancelled",
        details: req.query.error_description || req.query.error || "Passport rejected authentication",
    });
});

// Protected route
router.get("/me", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Authenticated user",
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            provider: req.user.provider,
        },
    });
});

export default router;