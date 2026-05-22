
export const otpExpiry = ()=>{
    return Date.now()+10*60*1000 //10 min
}

const generateOtp = ()=>{
    return String(Math.floor(100000 + Math.random()*900000))
}

export default generateOtp