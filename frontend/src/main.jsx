import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import './index.css'
import AddPatient from './AddPatient'
import UpdatePatient from './UpdatePatient'
import LengthOfStaySearch from './LengthOfStaySearch'
import AverageCostSearch from './AverageCostSearch'
import DepartmentCost from './components/DepartmentCost'
import DeletePatient from './components/DeletePatient'
import DepartmentStats from './components/DepartmentStats'

function Nav() {
  return (
    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', padding: 10, flexWrap: 'wrap' }}>
      <Link to="/">Add Patient</Link>
      <Link to="/update">Update Patient</Link>
      <Link to="/lengthofstay">Length of Stay Search</Link>
      <Link to="/avgcost">Average Cost Search</Link>
      <Link to="/DepartmentCos">Department Cost</Link>
      <Link to="/Deletepatient">Delete Patient</Link>
      <Link to="/Stats">Department Stats</Link>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/" element={<AddPatient />} />
        <Route path="/update" element={<UpdatePatient />} />
        <Route path="/lengthofstay" element={<LengthOfStaySearch />} />
        <Route path="/avgcost" element={<AverageCostSearch />} />
        <Route path="/DepartmentCos" element={<DepartmentCost />}/>
        <Route path="/Deletepatient" element={<DeletePatient />}/>
        <Route path="/Stats" element={<DepartmentStats />}/>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)