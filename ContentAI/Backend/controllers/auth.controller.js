import { prisma } from "../config/prisma.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const generateToken = (userId, res) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" })
    res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
    })
}
 
export const createUser = async (req, res) => {
    try {
        const { name, email, password } = req.body
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, password all are required" })
        }
        if (password.length < 8) {
            return res.status(400).json({ message: "Length should be atleast 8 characters long" })
        }
        const normalizedEmail = email.trim().toLowerCase()
        const existingUser = await prisma.user.findUnique({
            where: {
                email: normalizedEmail
            }
        })
        if (existingUser) {
            return res.status(400).json({ message: "Email already registered" })
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await prisma.user.create({
            data: {
                name,
                email: normalizedEmail,
                password: hashedPassword
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true
            }
        })
        generateToken(user.id, res)
        return res.status(201).json(user)
    } catch (error) {
        return res.status(500).json({ message: `Create User error ${error}` })
    }
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body
        if (!email.trim() || !password) {
            return res.status(400).json({ message: "Email and password both are required" })
        }
        const user = await prisma.user.findUnique({
            where: {
                email: email.trim().toLowerCase()
            }
        })
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }
        const checkPassword = await bcrypt.compare(password, user.password)
        if (!checkPassword) {
            return res.status(400).json({ message: "Invalid Password" })
        }
        generateToken(user.id, res)
        return res.status(200).json(user)
    } catch (error) {
        return res.status(500).json({ message: `Login failed error ${error}` })
    }
}

export const logout = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: false,
            sameSite: "strict"
        })
        return res.status(200).json({ message: "Logged Out successfully" })
    } catch (error) {
        return res.status(500).json({ message: `Log out error ${error}` })
    }
}

export const getCurrentUser = async(req, res) => {
    try{
        const user = await prisma.user.findUnique({
            where: {
                id: req.userId
            },
            select: {
                name: true,
                email: true,
                id: true,
                createdAt: true
            }
        })
        if(!user){
            return res.status(400).json({message: "User not found"})
        }
        return res.status(200).json(user)
    }catch(error){
        console.log(error)
        return res.status(500).json({message: `Failed to get current user ${error}`})
    }
}