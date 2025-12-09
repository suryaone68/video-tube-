import { ApiError } from "../utils/apiErrors.js";
import { asynHandler } from "../utils/async-Handler.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/api.Response.js";
import jwt from "jsonwebtoken"
import { upload } from "../middlewares/multer.middleware.js";

//?. ensures that the code doesn't crash if no 

const generateAccessAndRefreshTokens = async(userId)=>{


    try {
        const user = await User.findOne(userId)
        user.generateAccessToken() // id k lie generate krre ho 
        user.generateRefreshToken()
        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false})

         return {accessToken, refreshToken}
    } catch (error) {
        throw new ApiError(500, "something went wrong while generating refresh and access tokens")
    }
}

const registerUser = asynHandler( async (req, res) => {
    // get user details from frontend
    // validation - not empty
    // check if user already exists: username, email
    // check for images, check for avatar
    // upload them to cloudinary, avatar
    // create user object - create entry in db
    // remove password and refresh token field from response
    // check for user creation
    // return res


    const {fullName, email, username, password } = req.body
    //console.log("email: ", email);

    if (
        [fullName, email, username, password].some((field) => field?.trim() === "") // some => Checks whether at least one element in the array satisfies the given condition (callback function).
         // Returns:
    ) 
    {
        throw new ApiError(400, "All fields are required")
    }

    const existedUser = await User.findOne({
        $or: [{ username }, { email }]
    })

    if (existedUser) {
        throw new ApiError(409, "User with email or username already exists")
    }
    //console.log(req.files);

    const avatarLocalPath = req.files?.avatar[0]?.path;
    //const coverImageLocalPath = req.files?.coverImage[0]?.path;
  



    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path
    }
    

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!avatar) {
        throw new ApiError(400, "Avatar file is required")
    }
   

    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email, 
        password,
        username: username.toLowerCase()
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user")
    }

    return res
    .status(201)
    .json(
        new ApiResponse(200, createdUser, "User registered Successfully")
    )

} )

// login route
const loginUser = asynHandler(async(req, res)=>{

// req body  -> data leo
// username or email se login krvavo
//find the user if got in database then 
// password check  if correct generate access token and access token 
// send cokkie (tokens in cookies)


const {email, username, password} = req.body
  

if(!(username || email)){
      throw new ApiError(400, "username or email is required")
}  


const user = await User.findOne({
      $or: [{ username }, { email } ] // advance functionality people
      // find with email only but here we can find by any of one  by using or 
})
  if(!user){
      throw ApiError(404, "User doesn't exist")
  }

const isPasswordValid = await user.isPasswordCorrect(password)
  
if(!isPasswordValid){
      throw ApiError(404, "Invalid user credentials")
  }



const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id)

const loggedIn  = await User.findOne(user._id).select("-password  - refreshToken")
  
const option ={
    httpOnly: true,
    secure: true
}

return res
.status(200)
.cookie("accessToken:",   accessToken, option)
.cookie("refreshToken", refreshToken, option)
.json(
    new ApiResponse(200, 
        {
            
            user: loggedIn,
                  accessToken, 
                  refreshToken


        },
        "User logged In successfully"
    )
)

})

const logOutUser = asynHandler(async(req, res, next)=>{


await User.findByIdAndUpdate(
req.user._id, {

    $unset: { // mongodb query 
        refreshToken: 1, // $unset operator ka matlab hai field ka value update karna.
                                 //Yaha tum refreshToken ko undefined kar rahe ho → basically DB se refreshToken `hatana/clear karna.
        
    }

},

{
    new: true // ye updated document return karega.
}



)

const option ={
    httpOnly: true,
    secure: true
}

return res
.status(200)
.clearCookie("accessToken", accessToken)
.clearCookie("refresToken", refreshToken)
.json( new ApiResponse(200, {}, "User logged out succesfully"))
})
 
const refrehsAcessToken = asynHandler(async(req, res)=>{
   const incomingRefrehToken =  req.cookies.refreshToken || req.body.refreshToken 

  if (!incomingRefrehToken) {
     throw new ApiError(401, "unauthorized request" )


  } 

  try {
    const decodedToken  =  jwt.verify(incomingRefrehToken, process.env.REFRESH_TOKEN_SECRET )
      
    const user = await User.findById(decodedToken?._id)
    
    
    if (!user) {
      throw new ApiError(401, "Invalid ")
    }
  
  
    if (incomingRefrehToken  !== user?.refreshToken) {
      throw new ApiError(401, "Refresh Token  is expired")
    }
  
    const option ={
      httpOnly: true,
      secure: true
    }
  
  const { newaccessToken, newrefreshToken } = await  generateAccessAndRefreshTokens(user._id)
    
  
    
  
  return res
  .status(200)
  .cookie("newaccessToken", newaccessToken)
  .cookie("newrefreshToken", newrefreshToken)
  .json(
      new ApiResponse(
          200,
          {}
      )
  )
  } catch (error) {
     throw new ApiError(401, error?.message || "invalid refresh " )
  }
})

const changeCurrentPassword = asynHandler(async(req, res)=>{

const {oldPassword, newPassword} =  req.body


//  if (!(newPassword === confrimPassword)) {
//      throw new ApiError(400, "password doesnt match")
//  }


 const user = await User.findById(req.user?.id )
 const isPaaswordcorrect = await user.isPasswordCorrect(oldPassword) 

   if(!isPaaswordcorrect){
     throw new ApiError(400, "Invalid old password")
   }

  user.password = newPassword
  await user.save({validateBeforeSave: false})
 
  return res.status(200, )
  .json(new ApiResponse(200, {}, "Password change successfully"))

})

const getCurrentUser = asynHandler(async(req, res)=>{
return res.
status(200)
.json(200, req.user, "current user fetched successfully")


})

const updateAccountDetails = asynHandler(async(req, res)=>{

const {fullName, email} = req.body
 
if(!fullName || !email){
    throw new ApiError(400, "All field are requires")
}


const user = await User.findByIdAndUpdate(req.user?._id,
    {
        $set:{
            fullName,  // fullName: fullName
            email 
        }
    }, {new: true}
  ).select("-password")
return res
.status(200)
.json(new ApiResponse, user, "Account details updated succesfully")

})

const updateUserAvatar =  asynHandler(async(req, res)=>{

    const avatarLocalPath = req.file?.path

    if(!avatarLocalPath){
       throw new ApiError(400, "avatar file is required")
    }

  const avatar = await uploadOnCloudinary(avatarLocalPath)


  if(!avatar.url){
    throw new ApiError(400, "error while uploading avatar")
    }

  const user =   await User.findByIdAndUpdate(req.user?._id,
        {
            $set:{
                avatar: avatar.url
            }
        },

        {new: true}
    ).select("-password")
     .json(
        new ApiResponse, user, "avatarImage is updated successfully"
     )

})

const updateUserCoverImage = asynHandler(async(req, res)=>{
  
    const coverImageLocalPath = req.file?.path

    if (!coverImageLocalPath) {
        throw new ApiError(400, "Cover file is missing")
    }


   const coverImage = await uploadOnCloudinary(coverImageLocalPath)


   if(!coverImage.url){
    throw new ApiError(400, "Error while uploading on coverimage" )
   }

  
   const user = await findByIdAndUpdate(req.user?._id,
    {
        $set:{
            coverImage: coverImage.url
        }
    },

    {new:true}
   ).select("-password")


   return res.status(200)
   .json(
    new ApiResponse, user, "Cover image updated successfully"
   )

})

const getUserChannelProfile = asynHandler(async(req, res)=>{
  
const {username} =  req.params

if (!username?.trim()) {
    throw new ApiError(400, "username is missing")
}


const channel = await User.aggregate([{
     
    $match:{
        username: username?.toLowerCase()
    },

    $lookup:{    // subscriber
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscriber"

    },

     $lookup:{ // subscribedto maine kin kin ko kis hai
        from: "subscriptions",
        localField: "_id",
        foreignField: "subscriber",
        as: "subscribedTo"

    },
      


     $addFields:{
         subscriberCount: {
            $size: "subscribers"
         },

         $addFields:{
            channelSubscriebdTo:{
                $size: "subscribedTo"
            }
         },

         isSubscribed:{
            $cond:{
               if: {$in: [req.user?._id, "$subscribers.subscriber"]},


               then:true,
               else:false
            }   
         }

    
    

      },
    
       

   $project:{
    fullname: 1,
    username: 1,
    subscriberCount: 1,
    channelSubscriebdToCount: 1,
    isSubscribed: 1,
    avatar: 1,
    coverImage: 1,
    email: 1, 
    createdAt: 1
   }


}])


if(!channel?.length) {
     throw new ApiError(400, "channel doesnt exists")  
    }


    return res
    .status(200)
    .json(
        new ApiResponse(200, "User channel fetch successfully")
    )
})

const getWatchHistory = asynHandler(async(req, res)=>{

    const user = await User.aggregate([
        {
            $match:{
              _id: new mongoose.Types.ObjectId(req.user._id)  // converting  mongoose object id to id 
            }
            
           },

          {   // subpipipeline
             $lookup:{
              from: "videos",
              localField: "watchHistory",
              foreignField: "_id", // pora video ka document dega but ownwer user se connect uske  andr ka data nhi dega 
              as: "watchHistory",
              pipeline:[
                {
                    $lookup:{
                     from: "users",
                     localField: "owner",
                     foreignField: "_id",
                     as: "owner",
                     pipeline:[
                           {
                            
                            $project:{
                            fulname: 1,
                            username: 1,
                            avatar: 1

                            }

                           }
                     ]
                }
            }
              ]  

            },
 
           },

           {
                $addFields:{ // ya to nya field add krta h ya exitsing document ko modify karta hai
                   owner: {
                    $first: "$owner" // yha p owner array h uski first value niklani hai
                   }

                }

           }


     ])


     return res 
     .status(200)
     .json(
        new ApiResponse(200, user[0].watcHistory, "Watch History fetched successfully" )
      )
})

export { registerUser, loginUser, logOutUser, refrehsAcessToken, changeCurrentPassword, getCurrentUser, updateAccountDetails, updateUserAvatar, updateUserCoverImage, getUserChannelProfile, getWatchHistory }





