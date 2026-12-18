
import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },

  course: {
    type: String,
    required: true,
    trim: true
  },

  gender: {
    type: String,
    required: true,
    enum: ["Male", "Female"]
  },

  phone: {
    type: String,
    default: ""
  },

  photo: {
    type: String,
    default: ""
  }

}, { timestamps: true });

export default mongoose.model("Student", studentSchema);
