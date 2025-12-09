import dotenv from "dotenv"
import connectDB from "./db/indx.js";
import app from "./app.js";
dotenv.config({

    path: './.env'
})









connectDB()  
.then(()=>{
  app.listen(process.env.PORT || 8000, ()=>{
    console.log(`server is running at port: ${process.env.PORT}`);
    
  })  
})
.catch((error)=>{
    console.log("Mongo DB connection failed !!", error);
    
})






// function connectDB(){

// }


// connectDB()


// by iffee



// ;( async()=>{
//    try {
//     await mongoose.connect(`${process.env.MONGDB_URL}/${DB_NAME}`)
//     app.on("error", ()=>{
//         console.log(error);
//         throw error
        
//     })

//     app.listen(process.env.PORT, ()=>{
//         console.log(`app is listening on port ${process.env.PORT}`);
        
//     })


//    } catch (error) {
//     console.log(error);
//     throw error
//    }
    

// })()



// second approach sb file alag se banye bs is file m import kraye mongo mi file m connect kre 
// app ki file m routes bnaye 




