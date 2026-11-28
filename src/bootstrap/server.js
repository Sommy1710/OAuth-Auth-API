import express from "express";
import session from "express-session";
import {createServer} from 'http';
import passport from "passport";
import authRoutes from "../modules/auth/user.routes.js";
/*import {config} from "dotenv"
config()*/
import "../config/passport.js";
const app = express();
const server = createServer(app);
app.use(express.json());
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly:  true,
            secure: false,
            sameSite: "lax",
        },
    })
);

app.use(passport.initialize());
//routes
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "OAuth Authentication API is running",
    });
});


export {app, server};