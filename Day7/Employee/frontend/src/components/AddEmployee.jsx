
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AddEmployee() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        age: "",
        salary: "",
        designation: ""
    });

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });

        setErrors({
            ...errors,
            [name]: ""
        });
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = "Name is required";
        } else if (!/^[a-zA-Z ]+$/.test(formData.name.trim())) {
            newErrors.name = "Name should contain only letters";
        }

        if (!formData.age) {
            newErrors.age = "Age is required";
        } else if (!Number.isInteger(Number(formData.age)) ||
                   Number(formData.age) <= 0 ||
                   Number(formData.age) > 120) {
            newErrors.age = "Enter a valid age between 1 and 120";
        }

        if (!formData.salary) {
            newErrors.salary = "Salary is required";
        } else if (!Number.isFinite(Number(formData.salary)) ||
                   Number(formData.salary) < 0) {
            newErrors.salary = "Salary must be a valid non-negative number";
        }

        if (!formData.designation.trim()) {
            newErrors.designation = "Designation is required";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!validateForm()) {
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "http://localhost:8000/employees",
                {
                    name: formData.name.trim(),
                    age: Number(formData.age),
                    salary: Number(formData.salary),
                    designation: formData.designation.trim()
                }
            );

            setMessage(response.data.message);

            setFormData({
                name: "",
                age: "",
                salary: "",
                designation: ""
            });

        } catch (error) {
            setMessage(
                error.response?.data?.detail ||
                "Unable to add employee"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">
            <h1>Add Employee</h1>

            <form onSubmit={handleSubmit} noValidate>

                <div className="form-group">
                    <label>Name</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter employee name"
                    />
                    {errors.name && <p className="error">{errors.name}</p>}
                </div>

                <div className="form-group">
                    <label>Age</label>
                    <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleChange}
                        placeholder="Enter age"
                    />
                    {errors.age && <p className="error">{errors.age}</p>}
                </div>

                <div className="form-group">
                    <label>Salary</label>
                    <input
                        type="number"
                        name="salary"
                        value={formData.salary}
                        onChange={handleChange}
                        placeholder="Enter salary"
                    />
                    {errors.salary && <p className="error">{errors.salary}</p>}
                </div>

                <div className="form-group">
                    <label>Designation</label>
                    <input
                        type="text"
                        name="designation"
                        value={formData.designation}
                        onChange={handleChange}
                        placeholder="Enter designation"
                    />
                    {errors.designation && (
                        <p className="error">{errors.designation}</p>
                    )}
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Adding..." : "Add Employee"}
                </button>

                {message && <p className="success-message">{message}</p>}

                <button
                    type="button"
                    onClick={() => navigate("/employees")}
                >
                    Back to Employees
                </button>

            </form>
        </div>
    );
}

export default AddEmployee;
