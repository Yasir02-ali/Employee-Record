import mongoose from "mongoose"

const studentScheme = new mongoose.Schema({
    first_name:{
        type:String,
        required:true
    },
    last_name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    phone:{
        type:String,
        required:true
    },
    gender:{
        type:String,
        enum:['male','female','other'],
        required:true
    },
    profile_pic:{
        type:String
    }
}
)

const Students = mongoose.model("Students",studentScheme)

export default Students
