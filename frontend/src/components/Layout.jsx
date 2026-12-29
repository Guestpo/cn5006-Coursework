import { Link, NavLink, Outlet } from 'react-router-dom'
import { navLinks } from '../navLinks'

// Shared by every page: only the <Outlet /> part changes with the address
function Layout() {
    return (
        <>
            <header className="site-header">
                <Link to="/" className="site-title">UK Hospital Records</Link>
                <nav aria-label="Main">
                    {navLinks.map((link) => (
                        // NavLink adds class="active" to the current page's link
                        <NavLink key={link.to} to={link.to}>{link.label}</NavLink>
                    ))}
                </nav>
            </header>

            <main>
                <Outlet />
            </main>

            <footer>CN5006 Web and Mobile Application Development</footer>
        </>
    )
}

export default Layout
