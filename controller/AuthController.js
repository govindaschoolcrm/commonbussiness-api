const AuthModel = require('../model/AuthModel');
const SettingsModel = require('../model/SettingsModel');
const utility = require('../utility/utility');

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { business_name, owner_name, owner_email, owner_phone, address, password } = req.body;

    if (!business_name || !owner_name || !owner_email || !password) {
      return res.status(200).json({ success: 0, msg: 'Please provide business_name, owner_name, owner_email, and password.' });
    }

    // Check email uniqueness
    const existing = await AuthModel.getUserByEmail(owner_email);
    if (existing) {
      return res.status(200).json({ success: 0, msg: 'An account with this email already exists.' });
    }

    // Create main tenant
    const mainData = { business_name, owner_name, owner_email, owner_phone: owner_phone || null, address: address || null };
    const mainResult = await AuthModel.createMain(mainData);
    const main_id = mainResult.insertId;

    // Create admin user
    const hashedPassword = utility.generateMD5(password);
    const userData = { main_id, name: owner_name, email: owner_email, password: hashedPassword, role: 'admin' };
    const userResult = await AuthModel.createUser(userData);

    // Create default settings
    await SettingsModel.create({ main_id, theme: 'white-blue', primary_color: '#1d4ed8' });

    return res.status(200).json({
      success: 1,
      msg: 'Account registered successfully.',
      data: { main_id, user_id: userResult.insertId },
    });
  } catch (er) {
    console.error('register error:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(200).json({ success: 0, msg: 'Email and password are required.' });
    }

    const user = await AuthModel.getUserByEmail(email);
    if (!user) {
      return res.status(200).json({ success: 0, msg: 'Invalid email or password.' });
    }

    const hashedPassword = utility.generateMD5(password);
    if (user.password !== hashedPassword) {
      return res.status(200).json({ success: 0, msg: 'Invalid email or password.' });
    }

    if (!user.status) {
      return res.status(200).json({ success: 0, msg: 'Your account has been deactivated. Please contact support.' });
    }

    const payload = { userId: user.id, userEmail: user.email, main_id: user.main_id, role: user.role };
    const token = utility.makeJwt(payload, utility.jwtSecretKey, utility.tokenExpiresIn);
    const refreshToken = utility.makeJwt(payload, utility.jwtRefreshSecretKey, utility.refreshTokenExpiresIn);

    return res.status(200).json({
      success: 1,
      msg: 'Login successful.',
      data: {
        token,
        refresh_token: refreshToken,
        user: { id: user.id, main_id: user.main_id, name: user.name, email: user.email, role: user.role, business_name: user.business_name },
      },
    });
  } catch (er) {
    console.error('login error:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// POST /api/auth/refresh
exports.refresh = async (req, res) => {
  try {
    const { refresh_token } = req.body;
    if (!refresh_token) {
      return res.status(200).json({ success: 0, msg: 'refresh_token is required.' });
    }

    const newToken = utility.getTokenByUsingToken(refresh_token);
    if (!newToken) {
      return res.status(200).json({ success: 0, msg: 'Invalid or expired refresh token.' });
    }

    return res.status(200).json({ success: 1, msg: 'Token refreshed.', data: { token: newToken } });
  } catch (er) {
    console.error('refresh error:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// POST /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    const user_id = req.decoded.userId;

    if (!current_password || !new_password) {
      return res.status(200).json({ success: 0, msg: 'current_password and new_password are required.' });
    }

    const user = await AuthModel.getUserById(user_id);
    if (!user) {
      return res.status(200).json({ success: 0, msg: 'User not found.' });
    }

    if (user.password !== utility.generateMD5(current_password)) {
      return res.status(200).json({ success: 0, msg: 'Current password is incorrect.' });
    }

    await AuthModel.updatePassword(user_id, utility.generateMD5(new_password));
    return res.status(200).json({ success: 1, msg: 'Password changed successfully.' });
  } catch (er) {
    console.error('changePassword error:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  try {
    const user = await AuthModel.getUserById(req.decoded.userId);
    if (!user) {
      return res.status(200).json({ success: 0, msg: 'User not found.' });
    }
    return res.status(200).json({ success: 1, msg: 'User profile.', data: user });
  } catch (er) {
    console.error('me error:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};
