import { Link } from 'react-router-dom'
import { navLinks } from '../navLinks'

function Home() {
    return (
        <div>
            <h2>What would you like to do?</h2>
            <ul className="home-links">
                {navLinks.map((link) => (
                    <li key={link.to}>
                        <Link to={link.to}>{link.label}</Link>
                        <p>{link.description}</p>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default Home
