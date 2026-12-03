import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const apiUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function DisplayEmployees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    axios
      .get(`${apiUrl}/employees`, { signal: controller.signal })
      .then((response) => setEmployees(response.data))
      .catch((requestError) => {
        if (!axios.isCancel(requestError)) {
          setError("Could not load employees. Check that the API is running and try again.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <main className="container">
      <Link to="/">Back to home</Link>
      <h1>Employees</h1>
      {loading && <p role="status">Loading employees...</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {!loading && !error && (
        employees.length === 0 ? (
          <p>No employees found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Age</th>
                  <th scope="col">Salary</th>
                  <th scope="col">Designation</th>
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
          </div>
        )
      )}
    </main>
  );
}

export default DisplayEmployees;
