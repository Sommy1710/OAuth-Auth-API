import mongoose, {model, Schema} from "mongoose";

const userSchema = new Schema(
    {
        name: {
            type: String,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            select: false,
        },

        googleId: {
            type: String,
            unique: true,
            sparse: true,
        },

        provider: {
            type: String,
            enum: ["local", "google"],
            default: "local",
        },
    },
    {
        timestamps: true,
    }
);

const User = model("User", userSchema);
export default User;
