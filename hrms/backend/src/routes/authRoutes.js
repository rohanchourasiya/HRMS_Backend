import express from 'express'
import { forgotPassword, getEmployeeProfile, getEmployees, getMyProfile, loginUser, registerUser, resetPassword, updateUserStatus, verifyOtp } from '../controllers/authControllers.js'
import { authMiddleware, checkHr } from '../middlwares/authMiddleware.js'
import {roleMiddleware} from '../middlwares/roleMiddleware.js'


const router = express.Router()

router.post('/register', registerUser)
router.post('/verify', verifyOtp)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)
router.post('/login', loginUser)
router.get('/myprofile', authMiddleware, getMyProfile)
router.get('/employee-profile/:id', authMiddleware, roleMiddleware("hr"), getEmployeeProfile)
router.get('/employees', getEmployees)
router.put('/update-status/:id', authMiddleware, roleMiddleware("admin"), updateUserStatus )

export default router