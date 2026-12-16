import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

function AuthLayout({ children }) {
    return (
        <div className="auth-page">
            <header className="navbar">
                <Link to="/login" className="brand">
                    <span className="brand-icon">
                        <svg viewBox="0 0 24 24" fill="white">
                            <path d="M5 5h5l2 2h7v12H5z" />
                        </svg>
                    </span>
                    <span>Listify</span>
                </Link>

                <nav>
                    <Link to="/about">About us</Link>
                    <Link to="/contact">Contacts</Link>
                    <ThemeToggle className="theme-toggle-nav" />
                </nav>
            </header>

            <main className="auth-main">
                <svg
                    className="wave-background"
                    viewBox="0 0 1440 600"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    {Array.from({ length: 13 }, (_, i) => (
                        <path
                            key={i}
                            d={`M-50 ${230 + i * 15}
                            C 250 ${180 + i * 12},
                              350 ${350 + i * 9},
                              650 ${300 + i * 10}
                            S 1120 ${220 + i * 13},
                              1490 ${390 + i * 12}`}
                        />
                    ))}
                </svg>

                {children}
            </main>
        </div>
    );
}

export default AuthLayout;