import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function DisplayEmployees() {

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {

        const fetchEmployees = async () => {

            try {
                const response = await axios.get(
                    "http://localhost:8000/employees"
                );

                setEmployees(response.data);

            } catch (error) {
                setError("Unable to fetch employee records.");

            } finally {
                setLoading(false);
            }
        };

        fetchEmployees();

    }, []);

    if (loading) {
        return <h2>Loading employees...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    return (
        <div className="employee-container">

            <h1>Employee Details</h1>

            <button onClick={() => navigate("/")}>
                Back to Home
            </button>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Age</th>
                        <th>Salary</th>
                        <th>Designation</th>
                    </tr>
                </thead>

                <tbody>
                    {employees.map((employee) => (
                        <tr key={employee.id}>
                            <td>{employee.id}</td>
                            <td>{employee.name}</td>
                            <td>{employee.age}</td>
                            <td>{employee.salary}</td>
                            <td>{employee.designation}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {employees.length === 0 && (
                <p>No employee records found.</p>
            )}

        </div>
    );
}

export default DisplayEmployees;
