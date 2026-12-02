
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./components/Home";
import DisplayEmployees from "./components/DisplayEmployees";
import AddEmployee from "./components/AddEmployee";

import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />

                <Route
                    path="/employees"
                    element={<DisplayEmployees />}
                />

                <Route
                    path="/add-employee"
                    element={<AddEmployee />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;

