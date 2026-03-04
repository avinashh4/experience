import React, { useState } from 'react';

function Settings({ workTime, setWorkTime, shortBreak, setShortBreak, longBreak, setLongBreak, theme, setTheme }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="settings">
      <button onClick={() => setIsOpen(!isOpen)}>⚙️ Settings</button>
      {isOpen && (
        <div className="card settings-panel">
          <p>Modify slots (times in minutes) as needed.</p>
          <label>
            Work:
            <input type="number" value={workTime} onChange={(e) => setWorkTime(Number(e.target.value))} />
          </label>
          <label>
            Short Break:
            <input type="number" value={shortBreak} onChange={(e) => setShortBreak(Number(e.target.value))} />
          </label>
          <label>
            Long Break:
            <input type="number" value={longBreak} onChange={(e) => setLongBreak(Number(e.target.value))} />
          </label>
          <label>
            Theme:
            <input
              type="checkbox"
              checked={theme === 'dark'}
              onChange={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            />
            {theme === 'dark' ? 'Dark' : 'Light'}
          </label>
          <p>Note: Adjust volume in sounds for optimal focus (20–30% recommended).</p>
        </div>
      )}
    </div>
  );
}

export default Settings;