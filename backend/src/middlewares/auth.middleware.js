import { ApiError } from "../utils/apiErrors.js"
import { asynHandler } from "../utils/async-Handler.js"
import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js";
  
   export const verifyJWT = asynHandler(async(req, res, next)=>{

 
    try {
   const token = await req.cookies?.accessToken ||  req.header("Authorized")?.replace("Bearer", "") 
    //  Yeh token ke aage se Bearer prefix ko hata deta hai taaki aapko sirf token mile.
    
      if(!token){
        throw new ApiError(401, "Unauthorized request")
      }
      
    
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SCERET)
    
    const user = await User.findById(decodedToken?._id).selelct("-password  -refreshToken")
    
    
    if(!user){
        throw new ApiError(401, "invalid Access Token")
    }
   
  
  req.user = user;
   next()
   } catch (error) {
      throw new ApiError(401, error?.message || "Invalid access token")
    }
 
   })