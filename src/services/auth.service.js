const userRepository = require("../repositories/user.repository");

const bcrypt = require("bcrypt");

const { generateToken } = require("../utils/jwt");

class AuthService {
  // new user register

  async registerUser(userData) {
    const existingUser = await userRepository.findByEmail(userData.email);

    if (existingUser) {
      throw new Error("User already registered");
    }

    const hashPassword = await bcrypt.hash(userData.password, 10);

    // ALLOWED REGISTRATION FIELDS ONLY

    const newUserData = {
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      password: hashPassword,
      phone: userData.phone || "",
    };

    const user = await userRepository.create(newUserData);

    const token = generateToken({
      id: user._id,
    });

    const userObject = user.toObject();

    delete userObject.password;

    return {
      success: true,
      message: "User Created Successfully",
      token,
      data: userObject,
    };
  }

  // Login User

  async loginUser(email, password) {
    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    // CHECK ACCOUNT STATUS

    if (user.isActive === false) {
      throw new Error("Your account is inactive");
    }

    if (user.isBlocked) {
      throw new Error("Your account has been blocked");
    }

    // VERIFY PASSWORD

    const matchPassword = await bcrypt.compare(password, user.password);

    if (!matchPassword) {
      throw new Error("Invalid email or password");
    }

    // UPDATE LAST LOGIN

    user.lastLogin = new Date();

    await user.save();

    // GENERATE JWT

    const token = generateToken({
      id: user._id,
    });

    // REMOVE PASSWORD

    const userObject = user.toObject();

    delete userObject.password;

    return {
      success: true,
      message: "User logged in successfully",
      token,
      data: userObject,
    };
  }
}

module.exports = new AuthService();
