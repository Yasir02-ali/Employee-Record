import express from 'express';
import studentRoutes from './routes/students.routes.js';
import connectDb from './config/database.js';
import cors from 'cors';
import path, { dirname } from "path";
import { fileURLToPath } from "url";

// __dirname ka replacement ES Module me
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

connectDb();

const PORT = process.env.PORT;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(cors());

// Routes
app.use('/api/students', studentRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
