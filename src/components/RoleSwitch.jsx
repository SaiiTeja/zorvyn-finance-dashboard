import React from "react";

export default function RoleSwitch({ role, onChange }) {
  return (
    <div className="control-block">
      <label className="control-label" htmlFor="role-switch">
        Role
      </label>
      <select
        id="role-switch"
        className="control-input"
        value={role}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="viewer">Viewer</option>
        <option value="admin">Admin</option>
      </select>
    </div>
  );
}