import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <main className="container home">
      <h1>Employee Management System</h1>
      <p>View the employee directory.</p>
      <button onClick={() => navigate("/employees")}>Display Employees</button>
    </main>
  );
}

export default Home;
