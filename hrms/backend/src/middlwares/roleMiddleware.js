export const roleMiddleware = (...roles)=>{
    return (req, res, next)=>{
        console.log("USER ROLE", req.user.role)

        if(!req.user){
            return res.status(401).json({message: "Unauthorized"})
        }

        if(!roles.includes(req.user.role)){
            return res.status(403).json({message: "Access denied, you are not allowed"})
        }
        next()
    }
}

