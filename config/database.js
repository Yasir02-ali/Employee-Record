import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

const connectDb = () => {
    mongoose.connect(process.env.MONGO_URL)
    .then(()=>console.log('Database connected Successfully'))
    .catch(err => console.log(err))
}

export default connectDb