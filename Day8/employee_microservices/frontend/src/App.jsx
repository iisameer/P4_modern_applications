
import { useEffect, useState } from "react";
import API from "./api";
import "./App.css";

function App() {

    const [employees, setEmployees] = useState([]);
    const [name, setName] = useState("");
    const [departmentId, setDepartmentId] = useState("");
    const [message, setMessage] = useState("");

    const fetchEmployees = async () => {
        try {
            const response = await API.get("/employees");
            setEmployees(response.data);
        } catch (error) {
            setMessage("Unable to fetch employees");
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    

const addEmployee = async (e) => {
    e.preventDefault();

    const newEmployee = {
        name: name,
        department_id: Number(departmentId)
    };

    try {
        const response = await API.post("/employees", newEmployee);

        setMessage(response.data.message);

        setName("");
        setDepartmentId("");

        await fetchEmployees();

    } catch (error) {
        console.error(error.response?.data || error.message);

        setMessage(
            error.response?.data?.detail || "Unable to add employee"
        );
    }
};


    const deleteEmployee = async (id) => {

        try {
            const response = await API.delete(`/employees/${id}`);

            setMessage(response.data.message);

            fetchEmployees();

        } catch (error) {
            setMessage(
                error.response?.data?.detail || "Unable to delete employee"
            );
        }
    };

    return (
        <div className="container">

            <h1>Employee Management System</h1>

            <p className="subtitle">
                React + FastAPI + Microservices
            </p>

            <div className="form-section">

                <h2>Add New Employee</h2>

                <form onSubmit={addEmployee}>

                    <input
                        type="text"
                        placeholder="Enter employee name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />

                    <select
                        value={departmentId}
                        onChange={(e) => setDepartmentId(e.target.value)}
                        required
                    >
                        <option value="">Select Department</option>
                        <option value="101">Software Engineering</option>
                        <option value="102">Testing</option>
                        <option value="103">Human Resources</option>
                    </select>

                    <button type="submit">
                        Add Employee
                    </button>

                </form>

            </div>

            {message && <p className="message">{message}</p>}

            <div className="employee-section">

                <h2>Employee List</h2>

                <table>

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Department ID</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>

                        {employees.map((employee) => (

                            <tr key={employee.id}>

                                <td>{employee.id}</td>

                                <td>{employee.name}</td>

                                <td>{employee.department_id}</td>

                                <td>
                                    <button
                                        className="delete-btn"
                                        onClick={() => deleteEmployee(employee.id)}
                                    >
                                        Delete
                                    </button>
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {employees.length === 0 && (
                    <p>No employees found.</p>
                )}

            </div>

        </div>
    );
}

export default App;
