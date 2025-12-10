import React, { useState } from 'react';
import { auth } from '../services/api';

const AuthScreen = ({ onAuthenticated, onBack }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            let data;
            if (isLogin) {
                data = await auth.login(email, password);
            } else {
                data = await auth.signup(email, password, name);
            }
            onAuthenticated(data.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center p-4"
            style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
            <div className="card bg-dark border-light shadow-lg" style={{ maxWidth: '400px', width: '100%' }}>
                <div className="card-body p-5">
                    <h3 className="card-title text-center mb-4 text-white">
                        <i className="bi bi-person-circle me-2"></i>
                        {isLogin ? 'Sign In' : 'Create Account'}
                    </h3>

                    {error && <div className="alert alert-danger">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        {!isLogin && (
                            <div className="mb-3">
                                <label className="form-label text-white-50">Name</label>
                                <input
                                    type="text"
                                    className="form-control bg-dark text-white border-secondary"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                        )}
                        <div className="mb-3">
                            <label className="form-label text-white-50">Email</label>
                            <input
                                type="email"
                                className="form-control bg-dark text-white border-secondary"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label className="form-label text-white-50">Password</label>
                            <input
                                type="password"
                                className="form-control bg-dark text-white border-secondary"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="d-grid gap-2">
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
                            </button>
                            <button type="button" className="btn btn-outline-secondary text-white-50" onClick={onBack}>
                                Cancel
                            </button>
                        </div>
                    </form>

                    <div className="text-center mt-3">
                        <button
                            className="btn btn-link text-white-50 text-decoration-none"
                            onClick={() => setIsLogin(!isLogin)}
                        >
                            {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthScreen;
