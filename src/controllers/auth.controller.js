const authService = require('../services/auth.service')

const cookieOptons = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const register = async(req,res,next) => {
    try{

        const result = await authService.registerUser(req.body)

        res.cookie('token',result.token,cookieOptons);

        return res.status(201).json(result)
    }catch(error){
        next(error)
    }
}

const login = async(req,res,next) => {
    try{

        const {email,password} = req.body;

        const result = await authService.loginUser(email,password)

        res.cookie('token',result.token,cookieOptons)

        return res.status(200).json(result)
    }catch(error){
        next(error)
    }
}

const logout = async (req, res) => {

  res.clearCookie("token");

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });

};

module.exports = {
  register,
  login,
  logout,
};