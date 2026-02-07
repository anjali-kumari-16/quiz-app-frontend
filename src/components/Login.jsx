import React, { useState } from 'react';
import { loginStyles } from '../assets/dummyStyles';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogIn, Mail, Lock, Eye, EyeOff } from 'lucide-react';

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const navigate = useNavigate();

    //Email validation function
    const validate = () => {
        const e = {};
        if (!email) e.email = "Email is required";
        else if (!isValidEmail(email)) e.email = "Please enter a valid email";
        if (!password) e.password = "Password is required";
        return e;
    };

    const API_BASE = "http://localhost:4000";
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError("");
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            const payload = {
                email: email.trim().toLowerCase(),
                password,
            };

            const resp = await fetch(`${API_BASE}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await resp.json();

            if (!resp.ok) {
                setSubmitError(data.message || "Login failed");
                return;
            }

            // Save token and user info
            if (data.token) {
                localStorage.setItem("authToken", data.token);
                localStorage.setItem("currentUser", JSON.stringify(data.user));

                // Notify app of auth change
                window.dispatchEvent(new Event('authChanged'));

                // Navigate to home
                navigate("/");
            }
        } catch (error) {
            console.error('Login error:', error);
            setSubmitError('Failed to connect to server. Please ensure your backend is running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={loginStyles.pageContainer}>
            {/* Inject dynamic animations */}
            <style dangerouslySetInnerHTML={{ __html: loginStyles.animations }} />

            <div className={loginStyles.bubble1}></div>
            <div className={loginStyles.bubble2}></div>

            <Link to='/' className={loginStyles.backButton}>
                <ArrowLeft className={loginStyles.backButtonIcon} />
                <span className={loginStyles.backButtonText}>Back</span>
            </Link>

            <div className={loginStyles.formContainer}>
                <form onSubmit={handleSubmit} className={loginStyles.form} noValidate>
                    <div className={loginStyles.formWrapper}>
                        <div className={loginStyles.animatedBorder}>
                            <div className={loginStyles.formContent}>
                                <h2 className={loginStyles.heading}>
                                    <span className={loginStyles.headingIcon}>
                                        <LogIn className={loginStyles.headingIconInner} />
                                    </span>
                                    <span className={loginStyles.headingText}>Login</span>
                                </h2>

                                {submitError && (
                                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg text-center font-medium animate-pulse">
                                        {submitError}
                                    </div>
                                )}

                                <ul className="space-y-4 list-none p-0 mt-6">
                                    <li>
                                        <label className={loginStyles.labelText}>Email Address</label>
                                        <div className={loginStyles.inputContainer}>
                                            <div className={loginStyles.inputIcon}>
                                                <Mail className={loginStyles.inputIconInner} />
                                            </div>
                                            <input
                                                type="email"
                                                className={`${loginStyles.input}  ${errors.email ? loginStyles.inputError : loginStyles.inputNormal}`}
                                                value={email}
                                                placeholder="your@example.com"
                                                onChange={(e) => {
                                                    setEmail(e.target.value);
                                                    if (errors.email) {
                                                        setErrors((s) => ({
                                                            ...s,
                                                            email: undefined,
                                                        }));
                                                    }
                                                }}
                                                required
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className={loginStyles.errorText}>
                                                {errors.email}
                                            </p>
                                        )}
                                    </li>

                                    <li>
                                        <label className={loginStyles.labelText}>Password</label>
                                        <div className={loginStyles.inputContainer}>
                                            <div className={loginStyles.inputIcon}>
                                                <Lock className={loginStyles.inputIconInner} />
                                            </div>
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                className={`${loginStyles.input} ${loginStyles.passwordInput} ${errors.password
                                                    ? loginStyles.inputError : loginStyles.inputNormal}`}
                                                value={password}
                                                placeholder="enter your password"
                                                onChange={(e) => {
                                                    setPassword(e.target.value);
                                                    if (errors.password) {
                                                        setErrors((s) => ({
                                                            ...s,
                                                            password: undefined,
                                                        }));
                                                    }
                                                }}
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((s) => !s)}
                                                className={loginStyles.passwordToggle}
                                            >
                                                {showPassword ? <EyeOff className={loginStyles.passwordToggleIcon} /> : <Eye className={loginStyles.passwordToggleIcon} />}
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p className={loginStyles.errorText}>
                                                {errors.password}
                                            </p>
                                        )}
                                    </li>

                                    <li>
                                        <button type="submit" className={loginStyles.submitButton} disabled={loading}>
                                            {loading ? "Signing In..." : "Sign In"}
                                        </button>
                                    </li>
                                </ul>

                                <div className="mt-8 text-center">
                                    <p className="text-gray-600 text-sm">
                                        Don't have an account?{' '}
                                        <Link to="/signup" className="text-indigo-600 font-bold hover:underline">
                                            Create account
                                        </Link>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;
