import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import { xss } from "express-xss-sanitizer";
import hpp from "hpp";
import cookieParser from "cookie-parser";
import cors from "cors";

import healthRoute from "./routes/health.routes.js";
import userRoute from "./routes/user.route.js";
import courseRoute from "./routes/course.route.js";
import mediaRoute from "./routes/media.route.js";
import purchaseRoute from "./routes/purchaseCourse.route.js";
import courseProgressRoute from "./routes/courseProgress.route.js";
import razorpayRoute from "./routes/razorpay.routes.js";


dotenv.config();

const app=express();
const PORT=process.env.PORT;

// Global rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});

//security middleware
app.use(helmet());//security HTTP headers
app.use("/api",limiter);
app.use(mongoSanitize()); // Data sanitization against NoSQL query injection
app.use(xss()); // Data sanitization against XSS
app.use(hpp()); // Prevent HTTP Parameter Pollution

//logging Middleware
if(process.env.NODE_ENV==='development'){
    app.use(morgan("dev"));
}

//body parser middleware
app.use(express.json({limit:"10kb"}));//strict 10kb body size limit to prevent payload attacks
app.use(express.urlencoded({extended:true, limit:"10kb"}));
app.use(cookieParser());

// CORS Configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "device-remember-token",
      "Access-Control-Allow-Origin",
      "Origin",
      "Accept",
    ],
  })
);

//API ROUTES
app.use("/health",healthRoute);
app.use("api/v1/user",userRoute);
app.use("/api/v1/media", mediaRoute);
app.use("/api/v1/course", courseRoute);
app.use("/api/v1/purchase", purchaseRoute);
app.use("/api/v1/progress", courseProgressRoute);
app.use("/api/v1/razorpay", razorpayRoute);

//THE 404 PAGES handler middlewares should always be at bottom 
app.use((req,res) =>{
    res.status(404).json({
        status:"error",
        message:"Route not found",
    });
});
//GLOBAL ERROR HANDLER 
app.use((err,req,res,next)=>{
    console.error(err.stack)
    res.status(err.status || 500).json({
        status: 'error',
        message: err.message ||'Internal server error',//stack trace ONLY via spread opperator  if running in development mode
        ...(process.env.NODE_ENV==='development' && {stack: err.stack})
    });
});


app.listen(PORT,() =>{
    console.log(`Server is running at ${PORT} in ${process.env.NODE_ENV} mode`);
});
