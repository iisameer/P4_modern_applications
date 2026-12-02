import { Link, Route, Routes } from 'react-router-dom'
import AddEmployee from './components/AddEmployee'
import DisplayAllEmployees from './components/DisplayAllEmployees'
import Home from './components/Home'
import Navbar from './components/Navbar'
import UpdateEmployee from './components/UpdateEmployee'

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/add" element={<AddEmployee />} />
          <Route path="/employees" element={<DisplayAllEmployees />} />
          <Route path="/edit/:id" element={<UpdateEmployee />} />
          <Route
            path="*"
            element={
              <section className="card">
                <h2>Page not found</h2>
                <Link to="/">Go home</Link>
              </section>
            }
          />
        </Routes>
      </main>
      <footer className="footer">Employee Management System · React + FastAPI + MySQL</footer>
    </div>
  )
}
