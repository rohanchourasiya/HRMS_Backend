import express from 'express'
import 'dotenv/config'
import connectDB from './src/config/db.js'
import authRoutes from './src/routes/authRoutes.js'

const port = process.env.PORT
const app = express()
app.use(express.json())
app.use('/api/users', authRoutes)

connectDB()

app.listen(port, ()=>console.log(`Server is running on ${port}`))