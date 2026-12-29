import { useRouteError } from 'react-router-dom'

// Shown by React Router if a component crashes, instead of a blank screen
function ErrorPage() {
    const error = useRouteError()
    console.error(error)

    return (
        <main>
            <h2>Something went wrong</h2>
            <p role="alert">This page could not be displayed.</p>
            <a href="/">Go to the home page</a>
        </main>
    )
}

export default ErrorPage
