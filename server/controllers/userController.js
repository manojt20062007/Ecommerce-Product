const User = require('../models/User');
const Address = require('../models/Address');
const KYC = require('../models/KYC');

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    if (!name && !email) {
      return res.status(400).json({ success: false, message: 'At least one field is required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Old and new password are required' });
    }

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(oldPassword);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Old password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
};

exports.addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'productId is required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { wishlist: productId } },
      { new: true }
    ).populate('wishlist');

    res.json({ success: true, data: user.wishlist });
  } catch (err) {
    next(err);
  }
};

exports.removeFromWishlist = async (req, res, next) => {
  try {
    const productId = req.body.productId || req.query.productId;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'productId is required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { wishlist: productId } },
      { new: true }
    ).populate('wishlist');

    res.json({ success: true, data: user.wishlist });
  } catch (err) {
    next(err);
  }
};

exports.getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist');
    res.json({ success: true, data: user.wishlist });
  } catch (err) {
    next(err);
  }
};

exports.addAddress = async (req, res, next) => {
  try {
    const { label, fullName, phone, addressLine1, addressLine2, city, state, postalCode, country } = req.body;

    if (!fullName || !phone || !addressLine1 || !city || !state || !postalCode || !country) {
      return res.status(400).json({ success: false, message: 'All address fields are required' });
    }

    const address = await Address.create({
      user: req.user.id,
      label,
      fullName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country
    });

    res.status(201).json({ success: true, data: address });
  } catch (err) {
    next(err);
  }
};

exports.getUserAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.user.id });
    res.json({ success: true, data: addresses });
  } catch (err) {
    next(err);
  }
};

exports.updateAddress = async (req, res, next) => {
  try {
    const address = await Address.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    if (address.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    res.json({ success: true, data: address });
  } catch (err) {
    next(err);
  }
};

exports.deleteAddress = async (req, res, next) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    if (address.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    await Address.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Address deleted' });
  } catch (err) {
    next(err);
  }
};

exports.becomeSeller = async (req, res, next) => {
  try {
    const { businessName, taxId, businessAddress, bankDetails } = req.body;
    
    if (!businessName || !taxId) {
      return res.status(400).json({ success: false, message: 'Business Name and Tax ID are required.' });
    }

    let kyc = await KYC.findOne({ user: req.user.id });
    
    if (kyc) {
      if (kyc.status === 'approved') {
        return res.status(400).json({ success: false, message: 'You are already an approved seller.' });
      }
      // Update existing pending/rejected KYC
      kyc.businessName = businessName;
      kyc.taxId = taxId;
      if (businessAddress) kyc.businessAddress = businessAddress;
      if (bankDetails) kyc.bankDetails = bankDetails;
      kyc.status = 'pending';
      await kyc.save();
    } else {
      kyc = await KYC.create({
        user: req.user.id,
        businessName,
        taxId,
        businessAddress,
        bankDetails
      });
    }

    // Update storeName in User but keep role as user for now
    await User.findByIdAndUpdate(req.user.id, {
      storeName: businessName
    });

    res.json({
      success: true,
      message: 'KYC submitted successfully. Pending admin approval.',
      data: kyc
    });
  } catch (err) {
    next(err);
  }
};
