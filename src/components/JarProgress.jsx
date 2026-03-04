import React from 'react';

function JarProgress({ beans, beanSize }) {
  const maxBeans = 4;
  const beanPositions = [
    { left: '20%', bottom: '10%' },
    { left: '50%', bottom: '10%' },
    { left: '35%', bottom: '30%' },
    { left: '40%', bottom: '50%' },
  ];

  return (
    <div className="card jar-card">
      <h3>Study Jar</h3>
      <div className="jar">
        {Array.from({ length: Math.min(beans, maxBeans) }).map((_, i) => (
          <div
            key={i}
            className="bean"
            style={{
              width: `${beanSize}px`,
              height: `${beanSize}px`,
              left: beanPositions[i].left,
              bottom: beanPositions[i].bottom
            }}
          />
        ))}
      </div>
      <p>{beans}/{maxBeans} Beans</p>
      {beans === maxBeans && <p>Long Break Unlocked! 🎉</p>}
    </div>
  );
}

export default JarProgress;