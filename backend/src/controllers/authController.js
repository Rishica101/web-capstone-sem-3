import bcrypt from "bcrypt";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const accessMinutes = Number(process.env.ACCESS_TOKEN_MINUTES || 15);
const refreshDays = Number(process.env.REFRESH_TOKEN_DAYS || 7);

function createAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: `${accessMinutes}m` }
  );
}

function createRefreshToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), random: crypto.randomUUID() },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: `${refreshDays}d` }
  );
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true" ||
      process.env.NODE_ENV === "production" ||
      process.env.CONTEXT === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: refreshDays * 24 * 60 * 60 * 1000
  };
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email, and password are required"
    });
  }

  if (String(password).length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters"
    });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const exists = await User.exists({ email: normalizedEmail });

  if (exists) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists"
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  // Public registration always creates a regular user.
  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role: "user"
  });

  const refreshToken = createRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  res.cookie("finditRefreshToken", refreshToken, cookieOptions());

  res.status(201).json({
    success: true,
    user: publicUser(user),
    accessToken: createAccessToken(user)
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  const user = await User.findOne({
    email: String(email).trim().toLowerCase()
  }).select("+password +refreshTokenHash");

  const passwordMatches =
    user && await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    return res.status(401).json({
      success: false,
      message: "Email or password is incorrect"
    });
  }

  const refreshToken = createRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  res.cookie("finditRefreshToken", refreshToken, cookieOptions());

  res.json({
    success: true,
    user: publicUser(user),
    accessToken: createAccessToken(user)
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.finditRefreshToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Refresh token is missing"
    });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    res.clearCookie("finditRefreshToken", cookieOptions());
    return res.status(401).json({
      success: false,
      message: "Refresh token is invalid or expired"
    });
  }

  const user = await User.findById(payload.sub).select("+refreshTokenHash");

  if (!user || user.refreshTokenHash !== hashToken(token)) {
    if (user) {
      user.refreshTokenHash = null;
      await user.save();
    }

    res.clearCookie("finditRefreshToken", cookieOptions());
    return res.status(401).json({
      success: false,
      message: "Refresh token has been revoked"
    });
  }

  // Rotate the refresh token each time it is used.
  const newRefreshToken = createRefreshToken(user);
  user.refreshTokenHash = hashToken(newRefreshToken);
  await user.save();

  res.cookie("finditRefreshToken", newRefreshToken, cookieOptions());

  res.json({
    success: true,
    user: publicUser(user),
    accessToken: createAccessToken(user)
  });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies.finditRefreshToken;

  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      const user = await User.findById(payload.sub).select("+refreshTokenHash");

      if (user && user.refreshTokenHash === hashToken(token)) {
        user.refreshTokenHash = null;
        await user.save();
      }
    } catch {
      // Clear an expired or invalid cookie as part of logout too.
    }
  }

  res.clearCookie("finditRefreshToken", cookieOptions());
  res.json({ success: true, message: "Logged out" });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});
