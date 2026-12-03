import { Route, Routes } from "react-router-dom";
import Home from "./Home";
import DisplayEmployees from "./DisplayEmployees";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/employees" element={<DisplayEmployees />} />
    </Routes>
  );
}

export default App;
