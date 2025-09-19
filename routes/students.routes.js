import express from "express";
const router = express.Router();
import Students from "../models/student.model.js";
import multer from "multer";
import path from "path";
import fs from "fs";

// Multer setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "./uploads");
    },
    filename: (req, file, cb) => {
        const newFilename = Date.now() + path.extname(file.originalname);
        cb(null, newFilename);
    },
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only images can be uploaded"), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 1024 * 1024 * 3, // 3 MB
    },
});

router.get('/', async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page) || 1; // Current page
    const limit = 5; // 5 records per page
    const skip = (page - 1) * limit;

    const query = {
      $or: [
        { first_name: { $regex: search, $options: 'i' } },
        { last_name: { $regex: search, $options: 'i' } }
      ]
    };

    const total = await Students.countDocuments(query);
    const students = await Students.find(query).skip(skip).limit(limit);

    res.json({
      students,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Single Student
router.get("/:id", async (req, res) => {
    try {
        const student = await Students.findById(req.params.id);
        if (!student) return res.status(404).json({ message: "student not found" });
        res.json(student);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add new student
router.post("/", upload.single("profile_pic"), async (req, res) => {
    try {
        const addStudent = new Students(req.body);
        if (req.file) {
            addStudent.profile_pic = req.file.filename;
        }
        const newStudent = await addStudent.save();
        res.status(201).json(newStudent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update student
router.put("/:id", upload.single("profile_pic"), async (req, res) => {
    try {
        const student = await Students.findById(req.params.id);
        if (!student) return res.status(404).json({ message: "student not found" });

        // Agar nayi file aayi hai to purani delete karo
        if (req.file) {
            if (student.profile_pic) {
                const oldPath = path.join("./uploads", student.profile_pic);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            student.profile_pic = req.file.filename;
        }

        // Baaki fields update karo
        Object.assign(student, req.body);

        const updatedStudent = await student.save();
        res.json(updatedStudent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// Delete student
router.delete("/:id", async (req, res) => {
    try {
        const deleteStudent = await Students.findByIdAndDelete(req.params.id);
        if (!deleteStudent)
            return res.status(404).json({ message: "student not found" });

        if (deleteStudent.profile_pic) {
            const filePath = path.join("./uploads", deleteStudent.profile_pic);

            if (fs.existsSync(filePath)) {
                fs.unlink(filePath, (err) => {
                    if (err) console.log("Failed to delete", err);
                });
            }
        }

        res.json({ message: "student deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
