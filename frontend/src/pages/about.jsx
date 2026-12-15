import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

function About() {
    return (
        <AuthLayout>
            <section className="about-card">
                <span className="about-label">ABOUT LISTIFY</span>

                <h1>
                    Organize your day.
                    <br />
                    <span>Achieve more.</span>
                </h1>

                <p className="about-description">
                    Listify is a simple and efficient task management
                    application designed to help you organize your daily
                    activities, manage your priorities, and stay productive.
                </p>

                <div className="about-features">
                    <div className="feature">
                        <div className="feature-icon">✓</div>
                        <h3>Manage Tasks</h3>
                        <p>Create, update and delete your daily tasks easily.</p>
                    </div>

                    <div className="feature">
                        <div className="feature-icon">◷</div>
                        <h3>Track Progress</h3>
                        <p>Monitor pending, ongoing and completed tasks.</p>
                    </div>

                    <div className="feature">
                        <div className="feature-icon">⌕</div>
                        <h3>Stay Organized</h3>
                        <p>Search and filter tasks to find what matters.</p>
                    </div>
                </div>

                <div className="about-bottom">
                    <p>
                        Make every day more organized with Listify.
                    </p>

                    <Link to="/register" className="about-button">
                        Get Started
                    </Link>
                </div>
            </section>
        </AuthLayout>
    );
}

export default About;