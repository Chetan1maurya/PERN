import express from "express"
import { createUser, getCurrentUser, login, logout } from "../controllers/auth.controller.js"
import { isAuth } from "../middlewares/isAuth.js"

const authRouter = express.Router()

authRouter.post("/createUser", createUser)
authRouter.post("/login", login)
authRouter.get("/logout", logout)
authRouter.get("/get-me", isAuth, getCurrentUser)

export default authRouter