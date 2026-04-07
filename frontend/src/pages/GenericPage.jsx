import React from 'react';

export default function GenericPage({ title, description }) {
  return (
    <div className="v0-dashboard">
      <div className="dashboard-header">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <div className="table-card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
        <p>A interface detalhada para <strong>{title}</strong> está pronta para ser implementada.</p>
        <p>Aqui você poderá ver a lista completa de dados associados a esta secção.</p>
      </div>
    </div>
  );
}
