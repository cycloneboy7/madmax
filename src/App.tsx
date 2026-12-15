import { useEffect, useRef, useState } from 'react'
import { Engine } from './engine/Engine'
import HeroOverlay from './components/HeroOverlay';
import './App.css'

function App() {
  const mountRef = useRef<HTMLDivElement>(null)
  const  engineRef = useRef<Engine | null>(null)

  const [gameStarted,setGameStarted] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;
    const engine = new Engine(mountRef.current);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && gameStarted) {
        engineRef.current?.returnToMenu();
        setGameStarted(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted]);

  const HandleEnterGame = () => {
    engineRef.current?.startDriving();
    setGameStarted(true);
  };


  return (
    <main className="experience">
       <div ref={mountRef} id="engine" />

      {!gameStarted && (
        <HeroOverlay onEnterGame={HandleEnterGame} />
      )}
    </main>
  )
}

export default App
