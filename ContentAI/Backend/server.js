import express from "express"
import dotenv from "dotenv"
import { connectDb } from "./config/prisma.js"
import authRouter from "./routes/user.route.js"
import cookieParser from "cookie-parser"
dotenv.config()
import cors from "cors"
import contentRouter from "./routes/content.route.js"

const app = express()

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true
    })
)

app.use(express.json())
const port = process.env.PORT

app.get("/health", (req,res) => {
    res.json("Hello from ContentAI Server")
})
app.use(cookieParser())
app.use("/api/auth", authRouter)
app.use("/api/content", contentRouter)

app.listen(port, () => {
    console.log(`Server started on ${port}`)
    connectDb()
})