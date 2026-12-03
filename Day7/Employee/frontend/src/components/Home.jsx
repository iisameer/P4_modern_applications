import React from "react";
import { useNavigate } from "react-router-dom";

function Home() {
    const navigate = useNavigate();

    return (
        <div className="home-container">
            <h1>Employee Management System</h1>

            <p>Welcome to the Employee Management System</p>

            <button onClick={() => navigate("/employees")}>
                Display Employees
            </button>
            <button onClick={() => navigate("/add-employee")}>
                Add Employee
            </button>
        </div>
    );
}

export default Home;
