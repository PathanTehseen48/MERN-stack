
import React, { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";

function StudentDashboard({ onLogout }) {
    const [gender, setGender] = useState("Male");
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);

    const [form, setForm] = useState({
        name: "",
        email: "",
        course: "",
        phone: ""
    });

    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");
    const API = "http://localhost:5000/api/students";

    // Load PNG icon as a Data URL
    const loadIcon = (src) => {
        return new Promise((resolve, reject) => {
            const img = new Image();

            img.onload = () => {
                try {
                    const canvas = document.createElement("canvas");
                    canvas.width = img.naturalWidth;
                    canvas.height = img.naturalHeight;

                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0);

                    resolve(canvas.toDataURL("image/png"));
                } catch (error) {
                    reject(error);
                }
            };

            img.onerror = () => {
                reject(new Error(`Could not load image: ${src}`));
            };

            img.src = src;
        });
    };

    // PDF Download with actual image icons
    const downloadPDF = async () => {
        try {
            const [boyIcon, girlIcon] = await Promise.all([
                loadIcon("/icons/boy.png"),
                loadIcon("/icons/girl.png")
            ]);

            const doc = new jsPDF();

            doc.setFontSize(20);
            doc.text("Student Management System", 14, 20);

            doc.setFontSize(12);
            doc.text("Student Records Report", 14, 30);
            doc.text(`Total Students: ${filteredStudents.length}`, 14, 40);
            doc.text(
                `Generated: ${new Date().toLocaleDateString()}`,
                14,
                48
            );

            autoTable(doc, {
                startY: 58,

                head: [[
                    "Student Name",
                    "Email",
                    "Course",
                    "Phone"
                ]],

                body: filteredStudents.map((student) => [
                    student.name,
                    student.email,
                    student.course,
                    student.phone || "-"
                ]),

                theme: "grid",

                styles: {
                    fontSize: 10,
                    minCellHeight: 15,
                    valign: "middle"
                },

                columnStyles: {
                    0: {
                        cellPadding: {
                            left: 17,
                            right: 3,
                            top: 4,
                            bottom: 4
                        }
                    }
                },

                didDrawCell: (data) => {
                    if (
                        data.section === "body" &&
                        data.column.index === 0
                    ) {
                        const student = filteredStudents[data.row.index];

                        const icon =
                            student.gender === "Male"
                                ? boyIcon
                                : girlIcon;

                        doc.addImage(
                            icon,
                            "PNG",
                            data.cell.x + 3,
                            data.cell.y + 2.5,
                            10,
                            10
                        );
                    }
                }
            });

            doc.save("Student_Report.pdf");

        } catch (error) {
            console.error("PDF Export Error:", error);
            alert(
                "PDF export failed. Please check boy.png and girl.png in public/icons."
            );
        }
    };

    // Excel Download with embedded image icons
    const downloadExcel = async () => {
        try {
            const [boyIcon, girlIcon] = await Promise.all([
                loadIcon("/icons/boy.png"),
                loadIcon("/icons/girl.png")
            ]);

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Students");

            worksheet.columns = [
                { header: "Sr. No.", key: "sr", width: 10 },
                { header: "", key: "icon", width: 8 },
                { header: "Student Name", key: "name", width: 25 },
                { header: "Email", key: "email", width: 30 },
                { header: "Course", key: "course", width: 20 },
                { header: "Phone", key: "phone", width: 18 }
            ];

            // Header styling
            const headerRow = worksheet.getRow(1);
            headerRow.height = 25;
            headerRow.font = { bold: true, size: 11 };
            headerRow.alignment = {
                vertical: "middle",
                horizontal: "center"
            };

            // Add student records
            filteredStudents.forEach((student, index) => {
                const row = worksheet.addRow({
                    sr: index + 1,
                    icon: "",
                    name: student.name,
                    email: student.email,
                    course: student.course,
                    phone: student.phone || "-"
                });

                row.height = 32;
                row.alignment = { vertical: "middle" };

                // Add actual image before student name
                const iconData =
                    student.gender === "Male"
                        ? boyIcon
                        : girlIcon;

                const base64 = iconData.split(",")[1];

                const imageId = workbook.addImage({
                    base64: base64,
                    extension: "png"
                });

                worksheet.addImage(imageId, {
                    tl: {
                        col: 1,
                        row: index + 1
                    },
                    ext: {
                        width: 24,
                        height: 24
                    },
                    editAs: "oneCell"
                });
            });

            // Add borders to all cells
            worksheet.eachRow((row) => {
                row.eachCell({ includeEmpty: true }, (cell) => {
                    cell.border = {
                        top: { style: "thin", color: { argb: "FFD9D9D9" } },
                        left: { style: "thin", color: { argb: "FFD9D9D9" } },
                        bottom: { style: "thin", color: { argb: "FFD9D9D9" } },
                        right: { style: "thin", color: { argb: "FFD9D9D9" } }
                    };
                });
            });

            const buffer = await workbook.xlsx.writeBuffer();

            const blob = new Blob([buffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "Student_Report.xlsx";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            URL.revokeObjectURL(url);

        } catch (error) {
            console.error("Excel Export Error:", error);
            alert(
                "Excel export failed. Please check the icon files and ExcelJS installation."
            );
        }
    };

    // Load Students
    const loadStudents = async () => {
        try {
            const response = await fetch(API, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.status === 401) {
                onLogout();
                return;
            }

            if (!response.ok) {
                setMessage(data.message || "Could not load students");
                return;
            }

            setStudents(data);

        } catch {
            setMessage("Backend connection failed.");
        }
    };

    useEffect(() => {
        loadStudents();
    }, []);

    // Form Change
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Add / Update Student
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const response = await fetch(
                editId ? `${API}/${editId}` : API,
                {
                    method: editId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        ...form,
                        gender
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Operation failed");
                return;
            }

            setMessage(
                editId
                    ? "Student updated successfully!"
                    : "Student added successfully!"
            );

            setForm({
                name: "",
                email: "",
                course: "",
                phone: ""
            });

            setGender("Male");
            setEditId(null);

            await loadStudents();

        } catch {
            setMessage("Backend connection failed.");
        }
    };

    // Edit Student
    const handleEdit = (student) => {
        setForm({
            name: student.name,
            email: student.email,
            course: student.course,
            phone: student.phone || ""
        });

        setGender(student.gender || "Male");
        setEditId(student._id);
        setMessage("");
    };

    // Delete Student
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this student?")) {
            return;
        }

        try {
            const response = await fetch(`${API}/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Delete failed");
                return;
            }

            setMessage("Student deleted successfully!");
            await loadStudents();

        } catch {
            setMessage("Backend connection failed.");
        }
    };

    // Search Students
    const filteredStudents = students.filter((student) =>
        `${student.name} ${student.email} ${student.course} ${student.phone} ${student.gender}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const totalCourses = new Set(
        students.map((student) => student.course)
    ).size;

    return (
        <div className="dashboard">

            <header className="dashboard-header">
                
            </header>

            <div className="stats-container">
                <div className="stat-card">
                    <h3>Total Students</h3>
                    <h1>{students.length}</h1>
                </div>

                <div className="stat-card">
                    <h3>Total Courses</h3>
                    <h1>{totalCourses}</h1>
                </div>
            </div>

            <section className="student-form">
                <h2>{editId ? "Edit Student" : "Add New Student"}</h2>

                <form onSubmit={handleSubmit}>
                    <input
                        name="name"
                        placeholder="Student Name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="email"
                        type="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="course"
                        placeholder="Course"
                        value={form.course}
                        onChange={handleChange}
                        required
                    />

                    <label>Gender</label>

                    <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        required
                    >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>

                    <input
                        name="phone"
                        placeholder="Phone Number"
                        value={form.phone}
                        onChange={handleChange}
                    />

                    <button type="submit">
                        {editId ? "Update Student" : "Add Student"}
                    </button>

                    {editId && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditId(null);
                                setGender("Male");
                                setForm({
                                    name: "",
                                    email: "",
                                    course: "",
                                    phone: ""
                                });
                            }}
                        >
                            Cancel
                        </button>
                    )}
                </form>

                <p>{message}</p>
            </section>

            <section className="student-list">
                <h2>Student Records ({filteredStudents.length})</h2>

                <button onClick={downloadPDF}>
                    Download PDF Report
                </button>

                <button onClick={downloadExcel}>
                    Download Excel Report
                </button>

                <input
                    placeholder="Search students..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Course</th>
                            <th>Phone</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredStudents.map((student) => (
                            <tr key={student._id}>
                                <td>
                                    <span
                                        onClick={() => setSelectedStudent(student)}
                                        style={{
                                            cursor: "pointer",
                                            color: "#2563eb",
                                            fontWeight: "600"
                                        }}
                                    >
                                        <img
                                            src={
                                                student.gender === "Male"
                                                    ? "/icons/boy.png"
                                                    : "/icons/girl.png"
                                            }
                                            alt={student.gender}
                                            style={{
                                                width: "30px",
                                                height: "30px",
                                                objectFit: "contain",
                                                verticalAlign: "middle",
                                                marginRight: "8px"
                                            }}
                                        />
                                        {student.name}
                                    </span>
                                </td>

                                <td>{student.email}</td>
                                <td>{student.course}</td>
                                <td>{student.phone || "-"}</td>

                                <td>
                                    <button onClick={() => handleEdit(student)}>
                                        Edit
                                    </button>

                                    <button onClick={() => handleDelete(student._id)}>
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {filteredStudents.length === 0 && (
                            <tr>
                                <td colSpan="5">No students found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </section>
            {selectedStudent && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(0,0,0,0.6)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 1000
                    }}
                >
                    <div
                        style={{
                            background: "#fff",
                            padding: "30px",
                            borderRadius: "15px",
                            width: "350px",
                            maxWidth: "90%"
                        }}
                    >
                        <button
                            onClick={() => setSelectedStudent(null)}
                            style={{ float: "right" }}
                        >
                            ✕
                        </button>

                        <div style={{ textAlign: "center" }}>
                            <img
                                src={
                                    selectedStudent.gender === "Male"
                                        ? "/icons/boy.png"
                                        : "/icons/girl.png"
                                }
                                alt={selectedStudent.gender}
                                style={{ width: "100px", height: "100px" }}
                            />

                            <h2>{selectedStudent.name}</h2>
                        </div>

                        <p><strong>Email:</strong> {selectedStudent.email}</p>
                        <p><strong>Course:</strong> {selectedStudent.course}</p>
                        <p><strong>Gender:</strong> {selectedStudent.gender}</p>
                        <p><strong>Phone:</strong> {selectedStudent.phone || "-"}</p>

                        <button
                            onClick={() => setSelectedStudent(null)}
                            style={{ width: "100%" }}
                        >
                            Close Profile
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default StudentDashboard;
