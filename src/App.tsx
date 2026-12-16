import { useEffect, useRef, useState } from 'react';
import { Engine, type GameHudState } from './engine/Engine';
import HeroOverlay from './components/HeroOverlay';
import './App.css';

const INITIAL_HUD: GameHudState = {
  armor: 3,
  maxArmor: 3,
  distanceMeters: 0,
  warning: false,
  hitFlash: false,
  gameOver: false,
};

function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);

  const [gameStarted, setGameStarted] = useState(false);
  const [hud, setHud] = useState<GameHudState>(INITIAL_HUD);

  useEffect(() => {
    if (!mountRef.current) return;
    const engine = new Engine(mountRef.current, (next) => {
      setHud((prev) =>
        prev.armor === next.armor &&
        prev.maxArmor === next.maxArmor &&
        prev.distanceMeters === next.distanceMeters &&
        prev.warning === next.warning &&
        prev.hitFlash === next.hitFlash &&
        prev.gameOver === next.gameOver
          ? prev
          : next
      );
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && gameStarted && !hud.gameOver) {
        engineRef.current?.returnToMenu();
        setGameStarted(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, hud.gameOver]);

  const HandleEnterGame = () => {
    engineRef.current?.startDriving();
    setGameStarted(true);
  };

  const handleRestart = () => {
    engineRef.current?.restartGame();
    setHud(INITIAL_HUD);
    setGameStarted(true);
  };

  const handleBackToMenu = () => {
    engineRef.current?.restartGame();
    engineRef.current?.returnToMenu();
    setHud(INITIAL_HUD);
    setGameStarted(false);
  };

  return (
    <main className="experience">
      <div ref={mountRef} id="engine" />

      {!gameStarted && !hud.gameOver && (
        <HeroOverlay onEnterGame={HandleEnterGame} />
      )}

      {gameStarted && !hud.gameOver && (
        <div className="game-hud">
          {hud.hitFlash && <div className="hud-hit-flash" />}

          <div className="hud-panel">
            <div className="hud-armor">
              <span className="hud-label">ARMOR</span>
              <div className="hud-pips">
                {Array.from({ length: hud.maxArmor }).map((_, i) => (
                  <span
                    key={i}
                    className={`hud-pip ${i < hud.armor ? 'active' : 'damaged'}`}
                  />
                ))}
              </div>
            </div>
            <div className="hud-dist">
              <span className="hud-label">DIST</span>
              <span className="hud-value">{hud.distanceMeters} M</span>
            </div>
          </div>
        </div>
      )}

      {hud.gameOver && (
        <div className="gameover-overlay">
          <div className="gameover-card">
            <span className="gameover-kicker">Run Ended</span>
            <h2 className="gameover-title">Wasted</h2>
            <p className="gameover-stat">{hud.distanceMeters} M SURVIVED</p>
            <div className="gameover-actions">
              <button className="gameover-btn primary" onClick={handleRestart}>
                PLAY AGAIN →
              </button>
              <button className="gameover-btn" onClick={handleBackToMenu}>
                MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
