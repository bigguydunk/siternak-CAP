import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import apiClient from '../../api/apiClient';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiClient.post('/api/v1/auth/login', { email, password, role });
      if (res.data.success) {
        login(res.data.token, res.data.role, res.data.user);
        navigate(res.data.role === 'admin' ? '/admin' : '/petugas');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="card login">
      <h2>Masuk ke TernakKu</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleSubmit} className="stack">
        <label>
          Email:
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password:
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <label>
          Role:
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="admin">Admin</option>
            <option value="petugas">Petugas</option>
          </select>
        </label>
        <button type="submit" className="primary">Login</button>
      </form>
    </div>
  );
};

export default LoginPage;
