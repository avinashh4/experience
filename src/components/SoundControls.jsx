import React, { useEffect } from 'react';

function SoundControls({ currentSound, playSound, volume, setVolume }) {
  useEffect(() => {
    const sounds = ['lofi', 'white', 'brown'];
    sounds.forEach((id) => {
      const audio = document.getElementById(id);
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = volume;
      }
    });

    if (currentSound) {
      const audio = document.getElementById(currentSound);
      if (audio) {
        audio.volume = volume;
        audio.play().catch(() => {}); // ignore autoplay errors
      }
    }
  }, [currentSound, volume]);

  return (
    <div className="sound-controls card">
      <button onClick={() => playSound('lofi')}>
        {currentSound === 'lofi' ? 'Pause Lofi' : 'Play Lofi'}
      </button>
      <button onClick={() => playSound('white')}>
        {currentSound === 'white' ? 'Pause White' : 'Play White'}
      </button>
      <button onClick={() => playSound('brown')}>
        {currentSound === 'brown' ? 'Pause Brown' : 'Play Brown'}
      </button>

      <div style={{ marginTop: '12px' }}>
        <label title="Optimal range: 20-30% for unobtrusive background sound">
          Volume: {Math.round(volume * 100)}% (Optimal: 20-30%)
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
        />
      </div>
    </div>
  );
}

export default SoundControls;