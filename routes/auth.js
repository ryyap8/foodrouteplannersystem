const router=require("express").Router();
const User=require("../models/User");
const bcrypt=require("bcrypt");
const nodemailer = require("nodemailer");
const crypto = require("crypto");


//register
router.post("/register",async(req,res)=>{

    try{

        const {username,email,password}=req.body;

        const existingUser=await User.findOne({email});

        if(existingUser){
            return res.json({
                success:false,
                message:"Email already exists"
            });
        }

        // Password format validation
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

        if (!passwordRegex.test(password)) {
            return res.json({
                success: false,
                message: "Password must be at least 8 characters long and include letter, number, special character."
            });
        }

        const hashedPassword=await bcrypt.hash(password,10);

        // generate verification token
        const token = crypto.randomBytes(32).toString("hex");

        const user=new User({
            username,
            email,
            password: hashedPassword,
            verificationToken: token,
            isVerified: false
        });

        await user.save();

        // send email
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: "foodrouteplanner@gmail.com",
                pass: "kewi wftl qfyy iazj"
            }
        });

        const verifyLink = `http://localhost:3000/auth/verify-email/${token}`;

        await transporter.sendMail({
            from: "foodrouteplanner@gmail.com",
            to: email,
            subject: "Verify your email",
            html: `
                <h2>Email Verification</h2>
                <p>Click below to verify your account:</p>
                <a href="${verifyLink}">Verify Email</a>
            `
        });

        res.json({
            success:true,
            message: "Registered successful. Please check your email to verify account."
        });

    }
    catch(err){

        res.json({
            success:false,
            message:err.message
        });

    }

});


//login
router.post("/login",async(req,res)=>{

    const {email,password}=req.body;

    const user=await User.findOne({email});

    if(!user){

        return res.json({
            success:false,
            message:"User not found"
        });
    }

    if (!user.isVerified) {
        return res.json({
            success: false,
            message: "Please verify your email before login"
        });
    }

    const valid=await bcrypt.compare(
        password,
        user.password
    );

    if(!valid){

        return res.json({
            success:false,
            message:"Wrong password"
        });

    }

    req.session.user={

        _id:user._id,
        username:user.username,
        email: user.email

    };

    res.json({
        success:true,
        username:user.username,
        email: user.email,
        message: "Login successful"
    });

});

router.get("/verify-email/:token", async (req, res) => {

    try {

        const user = await User.findOne({ verificationToken: req.params.token });

        if (!user) {
            return res.send(`
                <h2>Invalid or expired verification link</h2>
            `);
        }

        user.isVerified = true;
        user.verificationToken = undefined;

        await user.save();

        return res.send(`
            <h2>Email verified successfully!</h2>
            <p>You will be redirected to login page in 3 seconds...</p>

            <script>
                setTimeout(() => {
                    window.location.href = "/login.html";
                }, 3000);
            </script>
        `);

    } catch (err) {
        return res.send(`
            <h2>Verification failed</h2>
        `);
    }

});


//session check
router.get("/currentUser", async (req, res) => {

    if (!req.session.user) {
        return res.json({
            loggedIn: false
        });
    }

    try {

        const user = await User.findById(req.session.user._id);

        res.json({
            loggedIn: true,
            username: user.username,
            email: user.email,
            bio: user.bio
        });

    } catch (err) {

        console.log(err);

        res.json({
            loggedIn: false
        });

    }

});


//logout
router.get("/logout",(req,res)=>{

    req.session.destroy();

    res.json({
        success:true,
        message: "Logout successful"
    });

});

module.exports=router;