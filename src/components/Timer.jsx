import React from 'react';

function Timer({ timeLeft, mode, isRunning, startTimer, pauseTimer, resetTimer }) {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="card timer-card" style={{ textAlign: 'center', minWidth: '280px' }}>
      <div className="timer" style={{ fontSize: '4rem', fontWeight: 700, color: 'var(--accent-color)' }}>
        {formattedTime}
      </div>
      <p style={{ fontSize: '1.2rem', margin: '8px 0' }}>
        {mode.charAt(0).toUpperCase() + mode.slice(1)} Mode
      </p>

      <div style={{ marginTop: '16px' }}>
        <button onClick={startTimer} disabled={isRunning}>
          Start
        </button>
        <button onClick={pauseTimer} disabled={!isRunning}>
          Pause
        </button>
        <button onClick={resetTimer}>Reset</button>
      </div>
    </div>
  );
}

export default Timer;