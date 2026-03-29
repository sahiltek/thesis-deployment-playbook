import React from 'react';

interface Props {
  message?: string;
}

export default function Spinner({ message = 'Processing...' }: Props) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '20px',
      padding: '60px 20px',
    }}>
      {/* Thesis-branded spinner */}
      <div style={{ position: 'relative', width: '52px', height: '52px' }}>
        {/* Outer ring */}
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '2px solid var(--border)',
        }} />
        {/* Spinning arc */}
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '2px solid transparent',
          borderTopColor: 'var(--accent)',
          borderRightColor: 'rgba(78, 205, 196, 0.3)',
          animation: 'spin 0.9s linear infinite',
        }} />
        {/* Inner dot */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: 'var(--accent)',
          animation: 'pulse 1.5s ease-in-out infinite',
        }} />
      </div>

      <div style={{ textAlign: 'center' }}>
        <p style={{
          fontSize: '14px',
          fontWeight: '500',
          color: 'var(--text-secondary)',
          marginBottom: '4px',
        }}>
          {message}
        </p>
        <p style={{
          fontSize: '12px',
          color: 'var(--text-muted)',
        }}>
          Powered by Thesis Care Intelligence
        </p>
      </div>
    </div>
  );
}
