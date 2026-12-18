
import React, { useEffect, useState } from "react";

function AttendanceReport() {
    const API = "http://localhost:5000/api";
    const token = localStorage.getItem("token");

    const getToday = () => {
        const today = new Date();
        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");
    };

    const [date, setDate] = useState(getToday());
    const [students, setStudents] = useState([]);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadReport();
    }, [date]);

    const loadReport = async () => {
        setLoading(true);
        setMessage("");

        try {
            const [studentResponse, attendanceResponse] = await Promise.all([
                fetch(`${API}/students`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API}/attendance?date=${date}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            if (!studentResponse.ok || !attendanceResponse.ok) {
                throw new Error("Unable to load report");
            }

            const studentData = await studentResponse.json();
            const attendanceData = await attendanceResponse.json();

            setStudents(studentData);
            setRecords(attendanceData);
        } catch (error) {
            console.error(error);
            setMessage("Failed to load attendance report.");
        } finally {
            setLoading(false);
        }
    };

    const presentCount = records.filter(
        record => record.status === "Present"
    ).length;

    const absentCount = records.filter(
        record => record.status === "Absent"
    ).length;

    const totalMarked = presentCount + absentCount;

    const percentage = totalMarked
        ? ((presentCount / totalMarked) * 100).toFixed(1)
        : "0.0";

    const notMarked = Math.max(students.length - totalMarked, 0);

    return (
        <div className="attendance-report">
            <h2>Attendance Report</h2>

            <div className="report-date">
                <label>Select Date: </label>
                <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                />
            </div>

            {loading && <p>Loading report...</p>}
            {message && <p>{message}</p>}

            <div className="report-stats">
                <div className="report-card">
                    <h3>Total Students</h3>
                    <h2>{students.length}</h2>
                </div>

                <div className="report-card">
                    <h3>Present</h3>
                    <h2>{presentCount}</h2>
                </div>

                <div className="report-card">
                    <h3>Absent</h3>
                    <h2>{absentCount}</h2>
                </div>

                <div className="report-card">
                    <h3>Not Marked</h3>
                    <h2>{notMarked}</h2>
                </div>

                <div className="report-card">
                    <h3>Attendance Percentage</h3>
                    <h2>{percentage}%</h2>
                </div>
            </div>

            <h3>Student-wise Attendance</h3>

            <div className="attendance-table">
                <table>
                    <thead>
                        <tr>
                            <th>Student Name</th>
                            <th>Email</th>
                            <th>Course</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {students.map(student => {
                            const record = records.find(
                                item => item.student?._id === student._id
                            );

                            return (
                                <tr key={student._id}>
                                    <td>{student.name}</td>
                                    <td>{student.email}</td>
                                    <td>{student.course}</td>
                                    <td>
                                        <span className={
                                            record
                                                ? record.status === "Present"
                                                    ? "present-status"
                                                    : "absent-status"
                                                : "not-marked-status"
                                        }>
                                            {record
                                                ? record.status
                                                : "Not Marked"}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}

                        {!loading && students.length === 0 && (
                            <tr>
                                <td colSpan="4">No students found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AttendanceReport;
