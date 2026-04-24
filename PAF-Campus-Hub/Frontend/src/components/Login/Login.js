import React, { useState } from 'react';
import './Login.css';

function Login({ onLogin }) {
  const [isLoginView, setIsLoginView] = useState(true); // Toggle between Login and Register
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  
  // Registration Specific Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [uniqueId, setUniqueId] = useState(''); // Student ID or Employee ID
  const [programDept, setProgramDept] = useState(''); // Program for student, Dept for faculty

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsLoading(true);

    const endpoint = isLoginView ? '/login' : '/register';
    
    const payload = {
        username,
        password,
        role
    };

    // Add extra fields if registering
    if (!isLoginView) {
        if (!fullName || !email || !uniqueId) {
            setError("Please fill in all fields.");
            setIsLoading(false);
            return;
        }
        payload.name = fullName;
        payload.email = email;
        payload.id = uniqueId;
        
        if (role === 'student') payload.program = programDept;
        else payload.department = programDept;
    }

    try {
      const response = await fetch(`http://127.0.0.1:5000/api${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        if (isLoginView) {
            console.log("Login successful:", data.user);
            onLogin(data.user);
        } else {
            setSuccessMsg("Registration successful! Please login.");
            setIsLoginView(true); // Switch back to login
            // Clear fields
            setPassword('');
        }
      } else {
        setError(data.error || 'Operation failed');
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError('Network connection error.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="floating-shape shape1"></div>
        <div className="floating-shape shape2"></div>
        <div className="floating-shape shape3"></div>
      </div>

      <div className="login-card">
        <div className="login-header">
          <div className="university-logo">
            <div className="logo-circle">
              <img src="/paf-iast-logo.png" alt="Logo" className="logo-img" />
            </div>
          </div>
          <h1 className="university-name">PAF-IAST</h1>
          <h2 className="platform-name">Campus Hub</h2>
          <p className="tagline">{isLoginView ? 'Integrated Academic Service Terminal' : 'Create your account'}</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}
          {successMsg && <div className="success-message" style={{color: 'green', textAlign:'center', marginBottom:'15px'}}>{successMsg}</div>}

          {/* Common Fields */}
          <div className="form-group">
            <label htmlFor="role">I am a...</label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="form-select"
              disabled={isLoading}
            >
              <option value="student">Student</option>
              <option value="faculty">Faculty Member</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          {/* Registration Extra Fields */}
          {!isLoginView && (
            <>
                <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="form-input" placeholder="e.g. John Doe" required />
                </div>
                <div className="form-group">
                    <label>{role === 'student' ? 'Student ID' : 'Employee ID'}</label>
                    <input type="text" value={uniqueId} onChange={(e) => setUniqueId(e.target.value)} className="form-input" placeholder={role === 'student' ? "ST-XXX" : "FAC-XXX"} required />
                </div>
                <div className="form-group">
                    <label>Email Address</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="form-input" placeholder="name@example.com" required />
                </div>
                <div className="form-group">
                    <label>{role === 'student' ? 'Program' : 'Department'}</label>
                    <input type="text" value={programDept} onChange={(e) => setProgramDept(e.target.value)} className="form-input" placeholder={role === 'student' ? "e.g. CS" : "e.g. Computer Science"} />
                </div>
            </>
          )}

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username"
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="form-input"
              required
            />
          </div>

          <button type="submit" className="login-button" disabled={isLoading}>
            <span>{isLoading ? 'Processing...' : (isLoginView ? 'Sign In' : 'Register')}</span>
            {!isLoading && <div className="button-shine"></div>}
          </button>

          <div className="login-footer">
            <p style={{fontSize: '14px', marginTop: '15px'}}>
                {isLoginView ? "Don't have an account? " : "Already have an account? "}
                <span onClick={toggleView} className="forgot-link" style={{cursor: 'pointer', fontWeight: 'bold'}}>
                    {isLoginView ? "Sign Up" : "Login"}
                </span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;