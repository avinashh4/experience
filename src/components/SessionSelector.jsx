import React from 'react';

function SessionSelector({ setSessionDuration }) {
  return (
    <div className="session-selector card" style={{ padding: '40px 60px', textAlign: 'center' }}>
      <h2 style={{ marginBottom: '32px' }}>How long is your study session today?</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '300px', margin: '0 auto' }}>
        <button
          title="Quick focused session"
          onClick={() => setSessionDuration(2)}
          style={{ fontSize: '1.3rem', padding: '16px 32px' }}
        >
          2 Hours
        </button>

        <button
          title="Standard study block"
          onClick={() => setSessionDuration(4)}
          style={{ fontSize: '1.3rem', padding: '16px 32px' }}
        >
          4 Hours
        </button>

        <button
          title="Extended deep work session"
          onClick={() => setSessionDuration(6)}
          style={{ fontSize: '1.3rem', padding: '16px 32px' }}
        >
          6 Hours
        </button>
      </div>
    </div>
  );
}

export default SessionSelector;