
import React, { useEffect, useState } from "react";

function Attendance() {
    const API = "http://localhost:5000/api";
    const token = localStorage.getItem("token");

    const getToday = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const [date, setDate] = useState(getToday());
    const [students, setStudents] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    // Load students and attendance
    const loadAttendance = async () => {
        setLoading(true);
        setMessage("");

        try {
            const [studentResponse, attendanceResponse] =
                await Promise.all([
                    fetch(`${API}/students`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }),

                    fetch(`${API}/attendance?date=${date}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    })
                ]);

            if (
                studentResponse.status === 401 ||
                attendanceResponse.status === 401
            ) {
                setMessage("Session expired. Please login again.");
                return;
            }

            if (!studentResponse.ok || !attendanceResponse.ok) {
                throw new Error("Unable to load attendance records.");
            }

            const studentData = await studentResponse.json();
            const attendanceData = await attendanceResponse.json();

            setStudents(studentData);

            const savedAttendance = {};

            attendanceData.forEach((record) => {
                if (record.student?._id) {
                    savedAttendance[record.student._id] = record.status;
                }
            });

            setAttendance(savedAttendance);

        } catch (error) {
            console.error(error);
            setMessage("Failed to load attendance. Check backend connection.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAttendance();
    }, [date]);

    // Change attendance status
    const handleStatusChange = (studentId, status) => {
        setAttendance((previous) => ({
            ...previous,
            [studentId]: status
        }));
    };

    // Save attendance
    const saveAttendance = async () => {
        setLoading(true);
        setMessage("");

        try {
            const markedStudents = students.filter(
                (student) => attendance[student._id]
            );

            if (markedStudents.length === 0) {
                setMessage("Please mark attendance first.");
                return;
            }

            const results = await Promise.all(
                markedStudents.map((student) =>
                    fetch(`${API}/attendance`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            student: student._id,
                            date,
                            status: attendance[student._id]
                        })
                    })
                )
            );

            if (results.some((response) => !response.ok)) {
                throw new Error("Some attendance records could not be saved.");
            }

            setMessage("Attendance saved successfully!");

        } catch (error) {
            console.error(error);
            setMessage("Failed to save attendance.");
        } finally {
            setLoading(false);
        }
    };

    const presentCount = students.filter(
        (student) => attendance[student._id] === "Present"
    ).length;

    const absentCount = students.filter(
        (student) => attendance[student._id] === "Absent"
    ).length;

    return (
        <div className="attendance-page">

            <h2>Student Attendance Management</h2>

            <div className="attendance-date">
                <label>Select Date: </label>

                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                />
            </div>

            <div className="attendance-stats">
                <div className="stat-card">
                    <h3>Total Students</h3>
                    <h2>{students.length}</h2>
                </div>

                <div className="stat-card">
                    <h3>Present</h3>
                    <h2>{presentCount}</h2>
                </div>

                <div className="stat-card">
                    <h3>Absent</h3>
                    <h2>{absentCount}</h2>
                </div>
            </div>

            {loading && <p>Loading...</p>}

            <div className="attendance-table">
                <table>
                    <thead>
                        <tr>
                            <th>Student Name</th>
                            <th>Email</th>
                            <th>Course</th>
                            <th>Attendance</th>
                        </tr>
                    </thead>

                    <tbody>
                        {students.map((student) => (
                            <tr key={student._id}>
                                <td>
                                    <img
                                        src={
                                            student.gender === "Male"
                                                ? "/icons/boy.png"
                                                : "/icons/girl.png"
                                        }
                                        alt={student.gender}
                                        width="30"
                                        height="30"
                                        style={{
                                            verticalAlign: "middle",
                                            marginRight: "8px"
                                        }}
                                    />

                                    {student.name}
                                </td>

                                <td>{student.email}</td>
                                <td>{student.course}</td>

                                <td>
                                    <select
                                        value={attendance[student._id] || ""}
                                        onChange={(e) =>
                                            handleStatusChange(
                                                student._id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="">
                                            Select Status
                                        </option>

                                        <option value="Present">
                                            Present
                                        </option>

                                        <option value="Absent">
                                            Absent
                                        </option>
                                    </select>
                                </td>
                            </tr>
                        ))}

                        {!loading && students.length === 0 && (
                            <tr>
                                <td colSpan="4">
                                    No students found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <button
                onClick={saveAttendance}
                disabled={loading}
            >
                Save Attendance
            </button>

            {message && <p>{message}</p>}

        </div>
    );
}

export default Attendance;
