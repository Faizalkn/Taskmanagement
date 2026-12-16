import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import AuthLayout from "../components/AuthLayout";
import { toast } from "react-toastify";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await API.post("/login", formData);

            const token = response.data.accessToken;

            if (!token) {
                throw new Error("Access token was not returned by the server");
            }

            localStorage.setItem("accessToken", token);
            toast.success("Welcome back!");
            navigate("/home");
        } catch (err) {
            toast.error(err.response?.data?.message || err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <section className="auth-card">
                <div className="auth-heading">
                    <h2>Login</h2>
                    <p>
                        Welcome back! Sign in using your
                        <br />
                        social account or email to continue us
                    </p>
                </div>

                <div className="social-buttons">
                    <button type="button" aria-label="Facebook">
                        <span className="facebook" aria-hidden="true">f</span>
                    </button>

                    <button type="button" aria-label="Google">
                        <span className="google" aria-hidden="true">G</span>
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <button
                        className="auth-submit"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="switch-auth">
                    Don't have an account?
                    <Link to="/register"> Register</Link>
                </p>
            </section>
        </AuthLayout>
    );
}

export default Login;