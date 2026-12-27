import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, NavLink } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav>
      <div>
        <strong>TernakKu</strong> {user.role === 'admin' ? 'Admin Panel' : 'Petugas Panel'}
      </div>
      <div className="links">
        {user.role === 'admin' && (
          <>
            <NavLink end to="/admin">Dashboard</NavLink>
            <NavLink end to="/admin/petugas">Petugas</NavLink>
            <NavLink end to="/admin/semen">Semen</NavLink>
          </>
        )}
        {user.role === 'petugas' && (
          <>
            <NavLink end to="/petugas">Dashboard</NavLink>
          </>
        )}
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
