import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"


const app = express()
 // settings how to deal with request if this type like json ,
 // url m data , pdf , files
app.use(cors ({
    origin: process.env.CORS_ORIGIN,
    credentials: true

} ))

app.use(express.json({limit: "20kb"}))  // settings or set middleware


app.use(express.urlencoded({extended: true, limit: "20kb"}))

app.use(express.static("public"))

app.use(cookieParser())
 // take cookies from browser of user by using  server 



// import routes 
import router from './routes/user.routes.js'
 
// routes declaration
app.use("/api/v1/users", router)  


// http://localhost:8000/api/v1/users/register

export default app// or default app