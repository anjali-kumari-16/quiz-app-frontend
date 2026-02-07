import { signupStyles, loginStyles } from '../assets/dummyStyles'
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus, Mail, Lock, User, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);


const Signup = ({ onSignupSuccess = null }) => {
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [submitError, setSubmitError] = useState("");
    // email validation function also validting name email and password

    const validate = () => {
        const e = {};
        if (!name.trim()) e.name = "Name is required";
        if (!email) e.email = "Email is required";
        else if (!isValidEmail(email)) e.email = "Please enter a valid email";
        if (!password) e.password = "Password is required";
        else if (password.length < 6) {
            e.password = "Password must be at least 6 character"
        }
        return e;
    }
    const API_BASE = "http://localhost:4000";
    const handleSubmit = async (ev) => {
        ev.preventDefault();
        setSubmitError('');
        const v = validate();
        setErrors(v);
        if (Object.keys(v).length) return;
        setLoading(true);
        try {
            const payload = {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
            };

            const resp = await fetch(`${API_BASE}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await resp.json();

            if (!resp.ok) {
                setSubmitError(data.message || "Registration failed");
                return;
            }

            // Save token and user info
            if (data.token) {
                localStorage.setItem("authToken", data.token);
                localStorage.setItem("currentUser", JSON.stringify(data.user || {
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                }));

                // Notify app of auth change
                window.dispatchEvent(new Event('authChanged'));

                if (typeof onSignupSuccess === "function") {
                    onSignupSuccess(data.user);
                }

                // Navigate to home after registration
                navigate("/", { replace: true });
            }
        }
        catch (error) {
            console.error('Signup error:', error);
            setSubmitError('Failed to connect to server. Please ensure your backend is running on port 4000.');
        }
        finally {
            setLoading(false);
        }

    }

    return (
        <div className={signupStyles.pageContainer}>
            <Link to="/login" className={signupStyles.backButton}>
                <ArrowLeft className={signupStyles.backButtonIcon} />
                <span className={signupStyles.backButtonText}>Back</span>
            </Link>

            <div className={signupStyles.formContainer}>
                <form onSubmit={handleSubmit}>
                    <div className={signupStyles.animatedBorder}>
                        <div className={signupStyles.formContent}>
                            <h2 className={signupStyles.heading}>
                                <span className={signupStyles.headingIcon}>
                                    <UserPlus className={signupStyles.headingIconInner} />
                                </span>
                                <span className={signupStyles.headingText}>Create Account</span>
                            </h2>

                            {submitError && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                                    {submitError}
                                </div>
                            )}

                            <ul className="space-y-4 list-none p-0 mt-6">
                                <li>
                                    <label className={signupStyles.labelText}>Full Name</label>
                                    <div className={signupStyles.inputContainer}>
                                        <div className={signupStyles.inputIcon}>
                                            <User className={signupStyles.inputIconInner} />
                                        </div>
                                        <input
                                            type="text"
                                            className={`${signupStyles.input} ${errors.name ? signupStyles.inputError : signupStyles.inputNormal}`}
                                            value={name}
                                            placeholder="John Doe"
                                            onChange={(e) => {
                                                setName(e.target.value);
                                                if (errors.name) setErrors(s => ({ ...s, name: undefined }));
                                            }}
                                        />
                                    </div>
                                    {errors.name && <p className={signupStyles.errorText}>{errors.name}</p>}
                                </li>

                                <li>
                                    <label className={signupStyles.labelText}>Email Address</label>
                                    <div className={signupStyles.inputContainer}>
                                        <div className={signupStyles.inputIcon}>
                                            <Mail className={signupStyles.inputIconInner} />
                                        </div>
                                        <input
                                            type="email"
                                            className={`${signupStyles.input} ${errors.email ? signupStyles.inputError : signupStyles.inputNormal}`}
                                            value={email}
                                            placeholder="your@example.com"
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                if (errors.email) setErrors(s => ({ ...s, email: undefined }));
                                            }}
                                        />
                                    </div>
                                    {errors.email && <p className={signupStyles.errorText}>{errors.email}</p>}
                                </li>

                                <li>
                                    <label className={signupStyles.labelText}>Password</label>
                                    <div className={signupStyles.inputContainer}>
                                        <div className={signupStyles.inputIcon}>
                                            <Lock className={signupStyles.inputIconInner} />
                                        </div>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            className={`${signupStyles.input} ${signupStyles.passwordInput} ${errors.password ? signupStyles.inputError : signupStyles.inputNormal}`}
                                            value={password}
                                            placeholder="min. 6 characters"
                                            onChange={(e) => {
                                                setPassword(e.target.value);
                                                if (errors.password) setErrors(s => ({ ...s, password: undefined }));
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className={signupStyles.passwordToggle}
                                        >
                                            {showPassword ? <EyeOff className={signupStyles.passwordToggleIcon} /> : <Eye className={signupStyles.passwordToggleIcon} />}
                                        </button>
                                    </div>
                                    {errors.password && <p className={signupStyles.errorText}>{errors.password}</p>}
                                </li>

                                <li>
                                    <button type="submit" className={signupStyles.submitButton} disabled={loading}>
                                        {loading ? "Creating Account..." : "Create Account"}
                                    </button>
                                </li>
                            </ul>

                            <div className="mt-8 text-center border-t pt-6">
                                <p className="text-gray-600 text-sm">
                                    Already have an account?{' '}
                                    <Link to="/login" className="text-indigo-600 font-bold hover:underline">
                                        Login here
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </div>

                </form>

            </div>

        </div>
    )
}

export default Signup
