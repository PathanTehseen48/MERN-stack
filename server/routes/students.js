
import express from "express";
import Student from "../models/Student.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Get all students
router.get("/", async (req, res) => {
    try {
        const search = req.query.search || "";

        const students = await Student.find({
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { course: { $regex: search, $options: "i" } },
                { gender: { $regex: search, $options: "i" } }
            ]
        }).sort({ createdAt: -1 });

        res.json(students);

    } catch (error) {
        res.status(500).json({
            message: "Could not fetch students."
        });
    }
});

// Add student
router.post("/", async (req, res) => {
    try {
        const { name, email, course, gender, phone } = req.body;

        if (!name?.trim() || !email?.trim() || !course?.trim() || !gender) {
            return res.status(400).json({
                message: "Name, email, course and gender are required."
            });
        }

        const student = await Student.create({
            name,
            email,
            course,
            gender,
            phone
        });

        res.status(201).json(student);

    } catch (error) {
        res.status(400).json({
            message: error.code === 11000
                ? "Email already exists."
                : error.message
        });
    }
});

// Update student
router.put("/:id", async (req, res) => {
    try {
        const { name, email, course, gender, phone } = req.body;

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { name, email, course, gender, phone },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        res.json(student);

    } catch (error) {
        res.status(400).json({
            message: error.code === 11000
                ? "Email already exists."
                : "Invalid student data or ID."
        });
    }
});

// Delete student
router.delete("/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        res.json({
            message: "Student deleted successfully."
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid student ID."
        });
    }
});

export default router;
