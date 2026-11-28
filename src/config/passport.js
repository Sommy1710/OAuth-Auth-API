import passport from "passport";
import {Strategy as GoogleStrategy} from "passport-google-oauth20";
import User from "../modules/auth/user.schema.js";
import {config} from "dotenv"
config()

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL,
            scope: ["profile", "email"],
            state: true,
        },

        async (accessToken, refreshToken, profile, done) => {
    try {
        console.log("Google profile received:", profile.id);

        const email = profile.emails?.[0]?.value?.toLowerCase();

        console.log("Google email:", email);

        if (!email || profile._json.email_verified !== true) {
            console.log("Google email missing or not verified");

            return done(null, false);
        }

        let user = await User.findOne({
            googleId: profile.id,
        });

        if (user) {
            console.log("Existing Google user found");

            return done(null, user);
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log("Email already belongs to another account");

            return done(null, false);
        }

        user = await User.create({
            name: profile.displayName,
            email,
            googleId: profile.id,
            provider: "google",
        });

        console.log("New Google user created");

        return done(null, user);

    } catch (error) {
        console.error("Google strategy error:", error);

        return done(error, null);
    }
}
    )
);

export default passport;

/*
When someone visits our Google authentication endpoint:
  Passport redirects them to Google.
  Google asks them to select an account and authorize the sign-in.
  Google redirects them back to our callback URL.
  Passport receives their Google profile.
  We check whether their Google account already exists in MongoDB.
  If it doesn't, we create a new user.
  We return the authenticated user to our controller.
We use googleId to identify Google accounts rather than relying on email alone.
*/