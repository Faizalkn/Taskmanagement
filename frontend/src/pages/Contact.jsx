import AuthLayout from "../components/AuthLayout";

function Contact() {
    return (
        <AuthLayout>
            <section className="contact-card">

                <div className="contact-heading">
                    <span>GET IN TOUCH</span>
                    <h1>Contact Us</h1>
                    <p>
                        Have questions or need assistance?
                        Feel free to reach out to us.
                    </p>
                </div>

                <div className="contact-details">

                    <div className="contact-item">
                        <div className="contact-icon">✉</div>
                        <div>
                            <h3>Email Us</h3>
                            <p>support@listify.com</p>
                        </div>
                    </div>

                    <div className="contact-item">
                        <div className="contact-icon">☎</div>
                        <div>
                            <h3>Call Us</h3>
                            <p>+91 98765 43210</p>
                        </div>
                    </div>

                    <div className="contact-item">
                        <div className="contact-icon">⌖</div>
                        <div>
                            <h3>Our Location</h3>
                            <p>Kerala, India</p>
                        </div>
                    </div>

                </div>

                <div className="contact-bottom">
                    <h3>We're here to help!</h3>
                    <p>
                        Contact our team for any questions,
                        suggestions or technical support.
                    </p>
                    <a href="mailto:support@listify.com">
                        Send us an Email
                    </a>
                </div>

            </section>
        </AuthLayout>
    );
}

export default Contact;