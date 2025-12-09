import mongoose, {Schema} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2"


const vidoeSchema = new Schema({

videofile: {
 type: String, //cloudinary url
 required: true
},

thumbnail: {
type: String, //cloudinary url   
required: true
},

title: {
type: String, //cloudinary url
 required: true
},

description: {
type: String, //cloudinary url
required: true
},

duartion: {
    type:Number,
    required: true
},

view: {
    type: Number,
    default: 0
},

isPublished:{
  type: Boolean,
   

},

owner:{
type: Schema.Types.ObjectId,
ref: "User"

}







}, {timestamps: true})

vidoeSchema.plugin(mongooseAggregatePaginate)

export const Video = mongoose.model("Video", vidoeSchema)