
import express from "express";
import Attendance from "../models/Attendance.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get attendance by date
router.get("/", authMiddleware, async (req, res) => {
    try {
        const date = req.query.date;

        if (!date) {
            return res.status(400).json({
                message: "Date is required"
            });
        }

        const records = await Attendance.find({ date })
            .populate("student", "name email course gender");

        res.status(200).json(records);

    } catch (error) {
        console.error("Get Attendance Error:", error);

        res.status(500).json({
            message: "Failed to load attendance"
        });
    }
});

// Mark or update attendance
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { student, date, status } = req.body;

        if (!student || !date || !status) {
            return res.status(400).json({
                message: "Student, date and status are required"
            });
        }

        if (!["Present", "Absent"].includes(status)) {
            return res.status(400).json({
                message: "Invalid attendance status"
            });
        }

        const record = await Attendance.findOneAndUpdate(
            { student, date },
            { student, date, status },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Attendance saved successfully!",
            attendance: record
        });

    } catch (error) {
        console.error("Save Attendance Error:", error);

        res.status(500).json({
            message: "Failed to save attendance"
        });
    }
});

export default router;
