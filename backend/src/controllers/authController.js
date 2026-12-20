import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/token.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name?.trim() || !email?.trim() || !password) {
    throw new ApiError(400, 'Name, email, and password are required.');
  }
  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters.');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'user',
  });

  const token = signToken(user._id, user.role);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    user: user.toSafeObject(),
    token,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim() || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user._id, user.role);
  setAuthCookie(res, token);

  res.json({
    success: true,
    user: user.toSafeObject(),
    token,
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Signed out successfully.' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (name !== undefined) {
    if (!name.trim() || name.trim().length < 2) {
      throw new ApiError(400, 'Name must be at least 2 characters.');
    }
    user.name = name.trim();
  }
  if (phone !== undefined) {
    user.phone = String(phone).trim();
  }

  if (newPassword) {
    if (!currentPassword) {
      throw new ApiError(400, 'Current password is required to set a new password.');
    }
    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      throw new ApiError(401, 'Current password is incorrect.');
    }
    if (newPassword.length < 6) {
      throw new ApiError(400, 'New password must be at least 6 characters.');
    }
    user.password = newPassword;
  }

  await user.save();
  res.json({ success: true, user: user.toSafeObject() });
});

export const addAddress = asyncHandler(async (req, res) => {
  const { label, fullName, phone, street, city, state, postalCode, country, isDefault } = req.body;
  if (!fullName || !phone || !street || !city || !state || !postalCode) {
    throw new ApiError(400, 'Please fill out all required address fields.');
  }

  const user = await User.findById(req.user._id);
  if (isDefault || user.savedAddresses.length === 0) {
    user.savedAddresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  user.savedAddresses.push({
    label: label || 'Home',
    fullName,
    phone,
    street,
    city,
    state,
    postalCode,
    country: country || 'United States',
    isDefault: Boolean(isDefault || user.savedAddresses.length === 0),
  });

  await user.save();
  res.status(201).json({ success: true, user: user.toSafeObject() });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const idx = user.savedAddresses.findIndex((a) => String(a._id) === req.params.addressId);
  if (idx === -1) {
    throw new ApiError(404, 'Address not found.');
  }
  const removedDefault = user.savedAddresses[idx].isDefault;
  user.savedAddresses.splice(idx, 1);
  if (removedDefault && user.savedAddresses.length > 0) {
    user.savedAddresses[0].isDefault = true;
  }
  await user.save();
  res.json({ success: true, user: user.toSafeObject() });
});
