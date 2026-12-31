// Task 2.8: React Router application that joins all the components together
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout'
import AddPatient from './AddPatient'
import UpdatePatient from './UpdatePatient'
import LengthOfStaySearch from './LengthOfStaySearch'
import AverageCostSearch from './AverageCostSearch'
import DepartmentCost from './components/DepartmentCost'
import DeletePatient from './components/DeletePatient'
import DepartmentStats from './components/DepartmentStats'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ErrorPage from './pages/ErrorPage'

const router = createBrowserRouter([
    {
        path: '/',
        element: <Layout />,
        errorElement: <ErrorPage />,
        children: [
            { index: true, element: <Home /> },
            // Person 1
            { path: 'add-patient', element: <AddPatient /> },
            { path: 'update-patient', element: <UpdatePatient /> },
            // Person 2
            { path: 'department-cost', element: <DepartmentCost /> },
            { path: 'delete-patient', element: <DeletePatient /> },
            { path: 'department-stats', element: <DepartmentStats /> },
            // Person 3
            { path: 'stay-search', element: <LengthOfStaySearch /> },
            { path: 'cost-search', element: <AverageCostSearch /> },
            // Any other address
            { path: '*', element: <NotFound /> }
        ]
    }
])

function App() {
    return <RouterProvider router={router} />
}

export default App
