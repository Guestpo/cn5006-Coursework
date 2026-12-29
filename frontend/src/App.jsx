// Task 2.8: React Router application that joins all the components together
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout'
import DepartmentCost from './components/DepartmentCost'
import DeletePatient from './components/DeletePatient'
import DepartmentStats from './components/DepartmentStats'
import Home from './pages/Home'
import ComingSoon from './pages/ComingSoon'
import NotFound from './pages/NotFound'
import ErrorPage from './pages/ErrorPage'

// To add a finished component: import it above, then replace its <ComingSoon />
const router = createBrowserRouter([
    {
        path: '/',
        element: <Layout />,
        errorElement: <ErrorPage />,
        children: [
            { index: true, element: <Home /> },
            // Person 1
            { path: 'add-patient', element: <ComingSoon title="Add Patient" /> },
            { path: 'update-patient', element: <ComingSoon title="Update Patient" /> },
            // Person 2
            { path: 'department-cost', element: <DepartmentCost /> },
            { path: 'delete-patient', element: <DeletePatient /> },
            { path: 'department-stats', element: <DepartmentStats /> },
            // Person 3
            { path: 'stay-search', element: <ComingSoon title="Length of Stay Search" /> },
            { path: 'cost-search', element: <ComingSoon title="Average Cost Search" /> },
            // Any other address
            { path: '*', element: <NotFound /> }
        ]
    }
])

function App() {
    return <RouterProvider router={router} />
}

export default App
