import bcrypt from "bcrypt";
import User from "../models/User.js";

const safeUserSelect =
  "username email displayName role isBanned wallet userCode";

export const listUsers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const search = req.query.search?.trim();
    const userCode = req.query.userCode?.trim();

    const filter = {};
    if (userCode) {
      filter.userCode = userCode;
    }
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select(`${safeUserSelect} userCode`)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    const usersNeedingCode = users.filter((user) => !user.userCode);
    if (usersNeedingCode.length > 0) {
      await Promise.all(usersNeedingCode.map((user) => user.save()));
    }

    return res.status(200).json({
      users,
      totalUsers,
      page,
      totalPages: Math.ceil(totalUsers / limit) || 1,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????" });
  }
};

export const listRecentUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select(`${safeUserSelect} createdAt`)
      .sort({ createdAt: -1 })
      .limit(3);

    const usersNeedingCode = users.filter((user) => !user.userCode);
    if (usersNeedingCode.length > 0) {
      await Promise.all(usersNeedingCode.map((user) => user.save()));
    }

    return res.status(200).json({ users });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????" });
  }
};

export const createUserByAdmin = async (req, res) => {
  try {
    const { username, email, password, displayName, phoneNumber, isAdmin } =
      req.body || {};

    const normalizedUsername = username?.trim();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedUsername || !normalizedEmail || !password) {
      return res
        .status(400)
        .json({ message: "??? ??????? ????? ? ??? ???? ?????? ???" });
    }

    if (isAdmin && req.user?.role !== "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "??? ???? ????? ???????? ????? ?????" });
    }

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });

    if (existing) {
      return res
        .status(409)
        .json({ message: "????? ?? ??? ????? ?? ??? ?????? ???? ????" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: passwordHash,
      displayName: displayName?.trim() || undefined,
      phoneNumber: phoneNumber?.trim() || undefined,
      role: isAdmin ? "ADMIN" : "USER",
      emailVerified: true,
    });

    return res.status(201).json({
      message: "????? ?? ?????? ????? ??",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        isBanned: user.isBanned,
        displayName: user.displayName,
      },
    });
  } catch (err) {
    console.error(err);
    if (err?.code === 11000) {
      return res
        .status(409)
        .json({ message: "????? ?? ????? ?? ??? ?????? ?????? ???" });
    }
    if (err?.name === "ValidationError") {
      return res.status(400).json({ message: "???? ????? ??????? ???" });
    }
    return res.status(500).json({ message: "???? ????" });
  }
};

export const setUserBanStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { ban, reason } = req.body || {};

    if (req.user?.id === id) {
      return res.status(400).json({ message: "نمی‌توانید خودتان را بن کنید" });
    }

    const target = await User.findById(id);
    if (!target) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }
    if (target.role === "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "سوپر ادمین نمی‌تواند بن شود" });
    }

    if (target.role === "ADMIN" && req.user?.role !== "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "ادمین نمی‌تواند بن شود" });
    }

    const shouldBan = Boolean(ban);
    target.isBanned = shouldBan;
    target.bannedAt = shouldBan ? new Date() : null;
    target.banReason = shouldBan ? reason?.trim() || null : null;
    await target.save();

    return res.status(200).json({
      message: shouldBan ? "کاربر بن شد" : "بن کاربر برداشته شد",
      user: {
        id: target._id,
        isBanned: target.isBanned,
        bannedAt: target.bannedAt,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const deleteUserByAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user?.id === id) {
      return res.status(400).json({ message: "نمی‌توانید خودتان را حذف کنید" });
    }

    const target = await User.findById(id);
    if (!target) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }
    if (target.role === "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "سوپر ادمین نمی‌تواند حذف شود" });
    }

    if (target.role === "ADMIN" && req.user?.role !== "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "ادمین نمی‌تواند حذف شود" });
    }

    await target.deleteOne();
    return res.status(200).json({ message: "کاربر حذف شد" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const creditUserWallet = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body || {};

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: "مبلغ شارژ نامعتبر است" });
    }

    const user = await User.findById(id).select("wallet username role");
    if (!user) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }

    const currentBalance = Number(user.wallet?.balance || 0);
    user.wallet = {
      ...(user.wallet?.toObject?.() || user.wallet || {}),
      balance: currentBalance + numericAmount,
    };
    await user.save();

    return res.status(200).json({
      message: "کیف پول با موفقیت شارژ شد",
      walletBalance: user.wallet.balance,
      user: {
        id: user._id,
        wallet: user.wallet,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};
