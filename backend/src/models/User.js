import crypto from "crypto";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      select: false, // 👈 خیلی مهم
    },
    role: {
      type: String,
      enum: ["USER", "ADMIN", "SUPER_ADMIN"],
      default: "USER",
    },
    userCode: {
      type: String,
      unique: true,
      index: true,
      immutable: true,
      trim: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    avatarUrl: {
      type: String,
      trim: true,
    },
    displayName: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    gameAccounts: [
      {
        game: {
          type: String,
          trim: true,
          minlength: 2,
          maxlength: 50,
          enum: [
            "کلش رویال",
            "کلش آف کلنز",
            "پابجی",
            "کال آف دیوتی",
            "پلاتو",
          ],
        },
        accountName: {
          type: String,
          trim: true,
          minlength: 2,
          maxlength: 50,
        },
      },
    ],
    wallet: {
      balance: {
        type: Number,
        default: 0,
        min: 0,
      },
      currency: {
        type: String,
        default: "IRR",
        uppercase: true,
        trim: true,
      },
    },
    isBanned: {
      type: Boolean,
      default: false,
      index: true,
    },
    bannedAt: {
      type: Date,
    },
    banReason: {
      type: String,
      trim: true,
      maxlength: 200,
    },
  },
  {
    timestamps: true, // createdAt / updatedAt
  }
);

const generateUserCode = () =>
  `U${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

userSchema.pre("validate", async function setUserCode() {
  if (this.userCode) return;

  let candidate = generateUserCode();
  let exists = await this.constructor.exists({ userCode: candidate });
  while (exists) {
    candidate = generateUserCode();
    exists = await this.constructor.exists({ userCode: candidate });
  }

  this.userCode = candidate;
});

export default mongoose.model("User", userSchema);
