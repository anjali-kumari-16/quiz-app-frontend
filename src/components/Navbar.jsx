import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { navbarStyles } from '../assets/dummyStyles';
import { Award, LogIn, LogOut, Menu, X } from 'lucide-react';

function Navbar() {
    const navigate = useNavigate();
    const [loggedIn, setLoggedIn] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    // Sync auth state
    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('authToken');
            setLoggedIn(!!token);
        };
        checkAuth();
        window.addEventListener('authChanged', checkAuth);
        return () => window.removeEventListener('authChanged', checkAuth);
    }, []);

    // Logout Function
    const handleLogout = () => {
        localStorage.removeItem('authToken');
        localStorage.clear();
        window.dispatchEvent(new CustomEvent("authChanged"));
        setLoggedIn(false);
        setMenuOpen(false);
        navigate('/login');
    };

    return (
        <nav className={`${navbarStyles.nav} sticky top-0 z-50 shadow-lg`}>
            {/* Decorative Background Pattern */}
            <div
                style={{
                    backgroundImage: navbarStyles.decorativePatternBackground,
                }}
                className={navbarStyles.decorativePattern}
            />

            {/* Floating Decorative Bubbles */}
            <div className={navbarStyles.bubble1} />
            <div className={navbarStyles.bubble2} />
            <div className={navbarStyles.bubble3} />

            <div className={navbarStyles.container}>
                {/* Logo Section */}
                <div className={navbarStyles.logoContainer}>
                    <Link to='/' className={navbarStyles.logoButton} onClick={() => setMenuOpen(false)}>
                        <div className={navbarStyles.logoInner}>
                            <img
                                src="https://yt3.googleusercontent.com/eD5QJD-9uS--ekQJD-kDTCu1ZO4d7d7BTKLI"
                                alt="QuizMaster logo"
                                className={navbarStyles.logoImage}
                            />
                        </div>
                    </Link>
                </div>

                {/* Center Title Section */}
                <div className={navbarStyles.titleContainer}>
                    <div className={navbarStyles.titleBackground}>
                        <h1 className={navbarStyles.titleText}>
                            Hexagon Quiz Application
                        </h1>
                    </div>
                </div>

                {/* Right Side Buttons (Desktop) */}
                <div className={navbarStyles.desktopButtonsContainer}>
                    <NavLink to='/result' className={navbarStyles.resultsButton}>
                        <Award className={navbarStyles.buttonIcon} />
                        <span>My Result</span>
                    </NavLink>

                    {loggedIn ? (
                        <button onClick={handleLogout} className={navbarStyles.logoutButton}>
                            <LogOut className={navbarStyles.buttonIcon} />
                            <span>Logout</span>
                        </button>
                    ) : (
                        <NavLink to='/login' className={navbarStyles.loginButton}>
                            <LogIn className={navbarStyles.buttonIcon} />
                            <span>Login</span>
                        </NavLink>
                    )}
                </div>

                {/* Mobile Menu Toggle */}
                <div className={navbarStyles.mobileMenuContainer}>
                    <button
                        onClick={() => setMenuOpen((s) => !s)}
                        className={navbarStyles.menuToggleButton}
                    >
                        {menuOpen ? (
                            <X className={navbarStyles.menuIcon} />
                        ) : (
                            <Menu className={navbarStyles.menuIcon} />
                        )}
                    </button>
                </div>

                {/* Mobile Menu Panel */}
                {menuOpen && (
                    <div className={navbarStyles.mobileMenuPanel}>
                        <div className={navbarStyles.mobileMenuList}>
                            <NavLink
                                to='/result'
                                className={navbarStyles.mobileMenuItem}
                                onClick={() => setMenuOpen(false)}
                            >
                                <Award className={navbarStyles.mobileMenuIcon} />
                                <span>My Result</span>
                            </NavLink>

                            {loggedIn ? (
                                <button
                                    onClick={handleLogout}
                                    className={navbarStyles.mobileMenuItem}
                                >
                                    <LogOut className={navbarStyles.mobileMenuIcon} />
                                    <span>Logout</span>
                                </button>
                            ) : (
                                <NavLink
                                    to='/login'
                                    className={navbarStyles.mobileMenuItem}
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <LogIn className={navbarStyles.mobileMenuIcon} />
                                    <span>Login</span>
                                </NavLink>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
