import User from "../models/userModel.js";
import jwt from 'jsonwebtoken'
import { ApiResponse } from "../utils/apiResponse.js";

export const authMiddleware = async (req, res, next)=>{
    try {
        const authHeader = req.headers.authorization

        if(!authHeader||!authHeader.startsWith("Bearer")){
            return res.status(401).json({message: "No Token Provided"})
        }

        const token = authHeader.split(" ")[1]

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        console.log(decoded)

        const user = await User.findById(decoded.id).select('-password')
        if(!user){
            return res.status(400).json({message: "User not found"})
        }

        req.user = decoded
        next()
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({message: error.message})    
    }
}

export const checkHr = async (req, res, next)=>{
    if(req.user.role!=="hr"){
        return res.status(403).json(new ApiResponse(403, "Access forbidden"))
    }
    next()
}


