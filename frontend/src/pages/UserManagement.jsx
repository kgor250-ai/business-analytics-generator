import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Users,
  Shield,
  UserCheck,
  Key,
  Lock,
  Plus
} from 'lucide-react';

export const UserManagement = () => {
  const { user, showToast } = useApp();
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('Analyst');
  const [newUserPass, setNewUserPass] = useState('Welcome@123');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api.getUsers();
      if (res.users) {
        setUserList(res.users);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.register(newUserName, newUserEmail, newUserPass, newUserRole);
      if (res.user) {
        showToast(`User ${res.user.name} (${res.user.role}) created successfully!`);
        setNewUserName('');
        setNewUserEmail('');
        await loadUsers();
      } else {
        showToast(res.error || 'Failed to create user', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const rbacRoles = [
    { role: 'Admin', desc: 'Full platform privileges, API keys, user management, dataset deletion.' },
    { role: 'Manager', desc: 'Dataset upload, data cleaning rules, alert configuration, target setting.' },
    { role: 'Analyst', desc: 'KPI deep dive, AI insight generation, Ask Your Data chat, report exporting.' },
    { role: 'Viewer', desc: 'Read-only access to published executive dashboards and reports.' }
  ];

  return (
    <div className="fade-in" style={{ maxWidth: 960, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px 0' }}>Role-Based Access Control (RBAC)</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
          Manage platform stakeholders across 4 hierarchical privilege tiers: Admin, Manager, Analyst, and Viewer.
        </p>
      </div>

      {/* RBAC Tiers Matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14, marginBottom: 24 }}>
        {rbacRoles.map(r => (
          <div key={r.role} className="glass-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Shield size={16} color="var(--accent-primary)" />
              <strong style={{ fontSize: '14px' }}>{r.role}</strong>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              {r.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* User List Table */}
        <div className="glass-card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={16} color="var(--accent-secondary)" />
            <span>Authorized Accounts</span>
          </h3>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {userList.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'Admin' ? 'badge-critical' : u.role === 'Manager' ? 'badge-warning' : 'badge-info'}`}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Provision New Account */}
        <div className="glass-card" style={{ padding: 22 }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={16} color="var(--accent-primary)" />
            <span>Provision New User Account</span>
          </h3>

          <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Rachel Adams"
                className="glass-input"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
              />
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="rachel@company.com"
                className="glass-input"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
              />
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Role Level
              </label>
              <select
                className="glass-input"
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value)}
              >
                <option value="Admin">Admin (Full Control)</option>
                <option value="Manager">Manager (Operations & Uploads)</option>
                <option value="Analyst">Analyst (Query & Reports)</option>
                <option value="Viewer">Viewer (Read-Only Dashboards)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Initial Password
              </label>
              <input
                type="password"
                required
                className="glass-input"
                value={newUserPass}
                onChange={(e) => setNewUserPass(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ marginTop: 6 }}
              disabled={loading}
            >
              <UserCheck size={15} />
              <span>Create Account</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
