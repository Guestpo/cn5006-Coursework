import { Link } from 'react-router-dom'

function NotFound() {
    return (
        <div>
            <h2>Page not found</h2>
            <p>There is no page at this address.</p>
            <Link to="/">Go to the home page</Link>
        </div>
    )
}

export default NotFound
