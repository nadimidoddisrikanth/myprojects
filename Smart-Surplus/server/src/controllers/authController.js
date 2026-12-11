const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/config');
const { User, Restaurant, Organisation, Notification } = require('../models');

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

class AuthController {
  static async register(req, res, next) {
    try {
      const {
        name,
        email,
        password,
        phone,
        role = 'CUSTOMER',
        // Restaurant specific fields
        restaurantName,
        restaurantAddress,
        restaurantDescription,
        allowsDelivery,
        fssaiLicense,
        // Organisation specific fields
        organisationName,
        organisationType,
        organisationAddress,
        registrationNumber,
      } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Name, email, and password are required.',
        });
      }

      // Security rule: Public registration must never allow selecting the ADMINISTRATOR role
      if (role === 'ADMIN') {
        return res.status(403).json({
          success: false,
          message: 'Administrator registration cannot be performed through public registration.',
        });
      }

      const allowedRoles = ['CUSTOMER', 'RESTAURANT', 'ORGANISATION'];
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: `Invalid role specified. Must be one of: ${allowedRoles.join(', ')}`,
        });
      }

      const existingUser = await User.findOne({ where: { email: email.toLowerCase() } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }

      const password_hash = await bcrypt.hash(password, 10);

      const user = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password_hash,
        phone: phone ? phone.trim() : null,
        role,
        status: 'ACTIVE',
      });

      // Role-specific profile initialization
      if (role === 'RESTAURANT') {
        await Restaurant.create({
          owner_user_id: user.id,
          name: restaurantName || `${user.name}'s Kitchen`,
          description: restaurantDescription || 'Quality surplus food provider committed to zero food waste.',
          address: restaurantAddress || 'Main Street, City Center',
          phone: phone || null,
          approval_status: 'APPROVED', // approved by default in dev/demo or PENDING for admin review
          allows_delivery: !!allowsDelivery,
          fssai_license: fssaiLicense || 'FSSAI-' + Math.floor(10000000 + Math.random() * 90000000),
        });
      } else if (role === 'ORGANISATION') {
        await Organisation.create({
          owner_user_id: user.id,
          name: organisationName || `${user.name} Foundation`,
          organisation_type: organisationType || 'NGO',
          address: organisationAddress || 'Charity Avenue, City Center',
          phone: phone || null,
          registration_number: registrationNumber || 'NGO-REG-' + Math.floor(1000 + Math.random() * 9000),
          verification_status: 'VERIFIED', // verified for smooth demo
        });
      }

      // Welcome notification
      await Notification.create({
        user_id: user.id,
        title: 'Welcome to Smart Surplus!',
        message: `Welcome ${user.name}! Thank you for joining our mission to save food, save money, and serve humanity.`,
        notification_type: 'SYSTEM',
      });

      const token = generateToken(user);

      // Set HTTP-only cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: 'lax',
      });

      // Reload with relations
      const fullUser = await User.findByPk(user.id, {
        include: [
          { model: Restaurant, as: 'restaurant' },
          { model: Organisation, as: 'organisation' },
        ],
        attributes: { exclude: ['password_hash'] },
      });

      return res.status(201).json({
        success: true,
        message: 'Account successfully registered.',
        token,
        user: fullUser,
      });
    } catch (err) {
      next(err);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required.',
        });
      }

      const user = await User.findOne({
        where: { email: email.toLowerCase().trim() },
        include: [
          { model: Restaurant, as: 'restaurant' },
          { model: Organisation, as: 'organisation' },
        ],
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
      }

      if (user.status === 'SUSPENDED') {
        return res.status(403).json({
          success: false,
          message: 'Your account has been suspended. Please contact support.',
        });
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
      }

      const token = generateToken(user);

      res.cookie('token', token, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: 'lax',
      });

      const userJson = user.toJSON();
      delete userJson.password_hash;

      return res.json({
        success: true,
        message: 'Login successful.',
        token,
        user: userJson,
      });
    } catch (err) {
      next(err);
    }
  }

  static async logout(req, res) {
    res.clearCookie('token');
    return res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  }

  static async getMe(req, res, next) {
    try {
      const unreadCount = await Notification.count({
        where: { user_id: req.user.id, is_read: false },
      });

      const userJson = req.user.toJSON();
      userJson.unread_notifications_count = unreadCount;

      return res.json({
        success: true,
        user: userJson,
      });
    } catch (err) {
      next(err);
    }
  }

  static async getNotifications(req, res, next) {
    try {
      const notifications = await Notification.findAll({
        where: { user_id: req.user.id },
        order: [['created_at', 'DESC']],
        limit: 50,
      });

      return res.json({
        success: true,
        notifications,
      });
    } catch (err) {
      next(err);
    }
  }

  static async markNotificationRead(req, res, next) {
    try {
      const { id } = req.params;
      const notification = await Notification.findOne({
        where: { id, user_id: req.user.id },
      });

      if (!notification) {
        return res.status(404).json({ success: false, message: 'Notification not found' });
      }

      notification.is_read = true;
      await notification.save();

      return res.json({ success: true, message: 'Notification marked as read' });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AuthController;
