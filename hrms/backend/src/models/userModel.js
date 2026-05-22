import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
        trim: true
    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true     
    },
    password:{
        type: String,
        required: true,
    },
    role:{
        type: String,
        enum: ["admin", "hr", "employee"],
        default: "employee"
    },
    otp:{
        type: String
    },
    otpExpiry:{
        type: Date
    },
    // otpPurpose:{
    //     type: String,
    //     enum:["VERIFY_EMAIL", "FORGOT_PASSWORD"]
    // },
    isVerified:{
        type: Boolean,
        default: false
    },
    isResetOtpVerified:{
        type: Boolean,
        default: false
    },
    isActive:{
        type: Boolean,
        default: true
    }
    
    
}, {timestamps: true})

const User = mongoose.model('User', userSchema)
// console.log(User)

export default User