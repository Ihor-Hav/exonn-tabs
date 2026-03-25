import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import DynamicPage from "./DynamicPage";
import Layout from "./components/layout";

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route path="*" element={<DynamicPage />} />
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
