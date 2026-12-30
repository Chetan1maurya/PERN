import llm from "../config/llm.js"
import { prisma } from "../config/prisma.js"

const contentPrompts = {
    BLOG: `Write a detailed engaging, SEO-friendly blog post. Include a title, introduction, headings and conclusions.`,
    YOUTUBE_DESCRIPTION: `Write an engaging YouTube video description. Include a strong hook, summary, relevant keywords, and call to action.`,
    SOCIAL_CAPTION: `Write an engaging Instagram caption. Include a strong hook, readable formatting, and relevant hashtags.` 
}

export const generateContent = async(req,res) => {
    try{
        const {topic, type, keywords="", instuctions=""} = req.body
        if(!contentPrompts[type] || !topic?.trim()){
            return res.status(400).json({message: "Valid content type and topic are required"})
        }
        if(!req.userId){
            return res.status(400).json({message: "Authentication required"})
        }
        const prompt = `
        ${contentPrompts[type]}

        Topic: ${topic.trim()}
        Keywords: ${keywords.trim() || "Choose relevant keywords"}

        Important rules: 
        1. Return only the final, ready-to-publish content.
        2. Never output raw Markdown formatting symbols such as ** , *, or escaped symbols like \\*.
        3. For YouTube descriptions and Instagram captions, include relevant hashtags at the end.
        4. Keep the content relevant to the selected platform.
        5. Do not include explanation about how the content was generated.
        `  
        const response = await llm.invoke(prompt)
        const generatedText = typeof response.content === "string" ? 
        response.content.trim() 
        : response.content
        .filter((item) => item.type === "text")
        .map((item) => item.text)
        .join("\n")
        .trim();
        if(!generatedText){
            return res.status(400).json({message: "Gemini returned empty content."})
        }
        const savedContent = await prisma.generatedContent.create({
            data: {
                title: topic.trim(),
                prompt,
                content: generatedText,
                type,
                userId: req.userId
            }
        })
        return res.status(201).json(savedContent)
    }catch(error){
        return res.status(500).json({message: `Generated Content error ${error}`})
    }
}

export const getMyContent = async(req,res) => {
    try{
        const requestedPage = Number(req.query.page)
        const page = Math.max(1, Math.floor(requestedPage))
        const limit = 5
        const skip = (page-1) * limit //(1-1) * 5

        const contents = await prisma.generatedContent.findMany({
            where: {
                userId: req.userId
            },
            orderBy: {
                createdAt: "desc"
            },
            skip,
            take: limit
        })
        const totalContents = await prisma.generatedContent.count({
            where: {
                userId: req.userId
            }
        })
        return res.status(200).json({
            success: true,
            contents, 
            currentPage: page, 
            totalPages: Math.ceil(totalContents / limit),
            totalContents
        })
    }catch(error){
        console.log(error)
        return res.status(500).json({message: `Getmycontent error ${error}`})
    }
}