const Post = require('../models/Post')
const { randomUUID } = require('node:crypto')
const { mkdir, unlink, writeFile } = require('node:fs/promises')
const { join } = require('node:path')

const uploadDirectory = join(__dirname, '../public/uploads')
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])

module.exports = {
    getProfile: async (req,res)=>{
        try{
            const posts = await Post.find({user:req.user.id})
            res.render('profile.ejs', {posts: posts, user: req.user})
        }catch(err){
            console.log(err)
        }
    },
    getFeed: async (req,res)=>{
        try{
            const posts = await Post.find()
                .sort({ createdAt: 'desc' })
                .lean()
            res.render('feed.ejs', {posts: posts})
        }catch(err){
            console.log(err)
        }
    },
    getPost: async (req,res)=>{
        try{
            const post = await Post.findById(req.params.id)
            res.render('post.ejs', {post: post, user: req.user})
        }catch(err){
            console.log(err)
        }
    },
    createPost: async (req, res, next) => {
        if (!req.file || !imageTypes.has(req.file.mimetype)) {
            return res.status(400).send('An image is required')
        }

        const filename = randomUUID()
        const destination = join(uploadDirectory, filename)
        try {
            await mkdir(uploadDirectory, { recursive: true })
            await writeFile(destination, req.file.buffer, { flag: 'wx' })
        } catch (error) {
            return next(error)
        }

        try {
            await Post.create({
                title: req.body.title,
                image: '/uploads/' + filename,
                caption: req.body.caption,
                likes: 0,
                user: req.user.id,
            })
            return res.redirect('/profile')
        } catch (error) {
            await unlink(destination).catch(() => {})
            return next(error)
        }
    },
    likePost: async (req, res)=>{
        try{
            await Post.findOneAndUpdate({_id:req.params.id},
                {
                    $inc : {'likes' : 1}
                })
            console.log('Likes +1')
            res.redirect(`/post/${req.params.id}`)
        }catch(err){
            console.log(err)
        }
    },
    deletePost: async (req, res)=>{
        try{
            console.log(req.params)
            const deleted = await Post.findOneAndDelete({ _id: req.params.id, user: req.user.id })
            if (!deleted) return res.status(404).send('Post not found')
            console.log('Deleted Post')
            res.redirect('/profile')
        }catch(err){
            res.redirect('/profile')
        }
    }
}    