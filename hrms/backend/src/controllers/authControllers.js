import User from "../models/userModel.js";
import { ApiResponse } from "../utils/apiResponse.js";
import Msg from "../utils/resMessage.js";
import generateOtp, { otpExpiry } from "../utils/generateOtp.js";
import bcrypt from 'bcryptjs'
import jwt from "jsonwebtoken"

export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body

        //find exist user
        const existUser = await User.findOne({ email })
        if (existUser) {
            return res.status(400).json(new ApiResponse(400, Msg.USER_ALREADY_EXISTS))
        }

        //hashed password
        const hashedPassword = await bcrypt.hash(password, 10)

        //generate otp and otp expiry
        const otp = generateOtp()
        const hashedOtp = await bcrypt.hash(otp, 10)
        console.log(otp)
        const otpExpiryTime = otpExpiry()

        //create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            otp: hashedOtp,
            otpExpiry: otpExpiryTime,
            isVerified: false
        })

        return res.status(201).json(new ApiResponse(201, Msg.USER_REGISTER_SUCCESS, {
            user: {
                name,
                email,
            }
        }))
    } catch (error) {
        console.log(error.message)
        return res.status(500).json(new ApiResponse(500, Msg.INTERNAL_SERVER_ERROR))
    }
}

export const verifyOtp = async (req, res) => {
    try {
        const { email, otp, purpose } = req.body;

        //validation
        if (!email || !otp) {
            return res.status(400).json(new ApiResponse(new ApiResponse(400, Msg.OTP_REQUIRED)))
        }

        //find user
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json(new ApiResponse(400, Msg.USER_NOT_FOUND))
        }
        

        if (!user.otp || user.otpExpiry < Date.now()) {
            return res.status(400).json(new ApiRespons(400, Msg.OTP_EXPIRED))
        }

        // if(user.otpPurpose!==purpose){
        //     return res.status(400).json({message: "OTP Purspose mismatch"})
        // }

        //compare otp
        const otpMatch = await bcrypt.compare(otp, user.otp)
        if (!otpMatch) {
            return res.status(400).json(new ApiResponse(400, Msg.OTP_INVALID))
        }

        if (purpose == "password") {
            user.otp = null,
            user.otpExpiry = null,
            user.isResetOtpVerified = true

            await user.save()

            return res.status(201).json(new ApiResponse(200, Msg.OTP_VERIFIED_FOR_RESET))

        }


        user.otp = null;
        user.otpExpiry = null;
        user.isVerified = true
        // user.otpPurpose = null;
        await user.save()
        return res.status(200).json(new ApiResponse(200, "OTP Verified, Please Login"))
    } catch (error) {
        console.log(error.message)
        return res.status(500).json(new ApiResponse(500, Msg.INTERNAL_SERVER_ERROR))
    }

}

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        //validation
        if (!email || !password) {
            return res.status(400).json(new ApiResponse(400, Msg.ALL_FIELDS_REQUIRED))
        }

        //check user
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json(new ApiResponse(400, Msg.USER_NOT_FOUND))
        }

        if (!user.isVerified) {
            return res.status(400).json(new ApiResponse(400, MsgUSER_NOT_VERIFIED))
        }
        if(!user.isActive){
            return res.status(403).json(new ApiResponse(403, "Your account is deactivated"))
        }

        //password match
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(400).json(new ApiResponse(400, Msg.INVALID_CREDENTIALS))
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" })

        return res.status(200).json(new ApiResponse(200, Msg.LOGIN_SUCCESS, { token: token, user: user }))
    } catch (error) {
        console.log(error.message)
        return res.status(500).json(new ApiResponse(500, Msg.INTERNAL_SERVER_ERROR))
    }
}

export const getMyProfile = async (req, res) => {
    try {
        const email = req.user.email

        const user = await User.findOne({ email })

        if (!user) {
            return res.status(401).json(new ApiResponse(401, Msg.USER_NOT_FOUND))
        }

        res.status(200).json(new ApiResponse(200, Msg.PROFILE_FETCHED, {
            user: {
                name: user.name,
                email: user.email,
                role: user.role

            }
        }))
    } catch (error) {
        console.log(error.message)
        return res.status(500).json(new ApiResponse(500, Msg.INTERNAL_SERVER_ERROR))
    }
}


export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(403).json(new ApiResponse(403, Msg.USER_NOT_FOUND))
        }

        //user verified
        // if (!user.isVerified) {
        //     return res.status(403).json(new ApiResponse(403, "User not verified yet, please verify first"))
        // }

        const otp = generateOtp()
        const hashedOtp = await bcrypt.hash(otp, 10)
        user.otp = hashedOtp;
        user.otpExpiry = otpExpiry()
        user.isResetOtpVerified = false;

        await user.save()

        console.log(`Forgot Password OTP ${otp}`)

        return res.status(200).json(new ApiResponse(200, Msg.OTP_SENT_FOR_RESET))
    } catch (error) {
        console.log(error.message);
        return res.status(500).json(new ApiResponse(500, error.message))
    }
}

export const resetPassword = async (req, res) => {
    try {
        // console.log("RESET PASSWORD HIT");
        // console.log(req.body);
        const { email, newPassword } = req.body;

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json(new ApiResponse(400, Msg.USER_NOT_FOUND))
        }

        if (!user.isResetOtpVerified) {
            return res.status(403).json(403, Msg.OTP_NOT_VERIFIED_FOR_RESET)
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10)
        user.password = hashedPassword
        user.isResetOtpVerified = false
        // console.log("BEFORE SAVE");
        await user.save()
        // console.log("AFTER SAVE");

        return res.status(200).json(new ApiResponse(200, Msg.PASSWORD_RESET_SUCCESS))

    } catch (error) {
        console.log(error.message)
        return res.status(500).json(new ApiResponse(500, Msg.INTERNAL_SERVER_ERROR))
    }
}

export const getEmployeeProfile = async (req, res)=>{
    try {
        const {id}  = req.params

        const user = await User.findById(id)
        if(!user){
            return res.status(403).json(new ApiResponse(403, Msg.USER_NOT_FOUND))
        }

        return res.status(200).json(new ApiResponse(200, Msg.EMPLOYEE_DETAILS, user))
    } catch (error) {
        console.log(error.message)
        return res.status(500).json(new ApiResponse(500, Msg.INTERNAL_SERVER_ERROR))
    }
}

export const getEmployees = async (req, res)=>{
    try {
        const {isVerified, role} = req.query

        let filter  = {}

        if(isVerified!==undefined){
            filter.isVerified=isVerified==="true"
        }

        if(role){
            filter.role = role
        }
        // if(name){
        //     filter.name = name
        // }

        const employees = await User.find(filter)
        // if(!filter.employees){
        //     return res.status(403).json(new ApiResponse(403, Msg.EMPLOYEE_NOT_FOUND))
        // }

        return res.status(200).json(new ApiResponse(200, Msg.EMPLOYEE_FETCHED, employees))
    } catch (error) {
        console.log(error.message)
        return res.status(500).json(new ApiResponse(500, Msg.INTERNAL_SERVER_ERROR))
    }
}

export const updateUserStatus =async (req, res)=>{
    try {
        
        const id = req.params.id
        if(!id){
            return res.status(400).json(new ApiResponse(403, "Invalid Id"))

        }

        const user = await User.findById(id)
        if(!user){
            return res.status(403).json(new ApiResponse(403, "User  not found"))
        }

        user.isActive=!user.isActive

        await user.save()
        const msg = user.isActive?"User Activated": "User deactivated"
        return res.status(200).json(new ApiResponse(200, msg, user))

    } catch (error) {
        console.log(error.message)
        return res.status(500).json(new ApiResponse(500, "Internal Server error"))
        
    }
}

// export const updateUserStatus = async (req, res)=>{
//     try {
//         const id = req.params.id;
//         if(!id){
//             return res.status(403).json(new ApiResponse(403, "Invalid Id"))
//         }

//         const oldUser = await User.findById(id)
//         if(!oldUser){
//             return  res.status(403).json(new ApiResponse(403, "User not found"))
//         }

//         const updatedUser = await User.findByIdAndUpdate(id, {isActive: oldUser.isActive?false:true}, {new: true})

//         const msg = updatedUser.isActive?"User Activated": "User Deactivated"

//         return res.status(200).json(new ApiResponse(200, msg, updatedUser))
//     } catch (error) {
//         console.log(error.message)
//         return res.status(500).json(new ApiResponse(500, "Internal Server Error"))
//     }
// }

