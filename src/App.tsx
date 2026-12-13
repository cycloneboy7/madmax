import { useEffect, useRef } from 'react'
import { Engine } from './engine/Engine'
import './App.css'

function App() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mountRef.current) return;
    const engine = new Engine(mountRef.current);
    return () => {
      engine.dispose();
    };
  }, [])


  return (
    <main className="experience">
      <div ref={mountRef} id='engine'></div>
    </main>
  )
}

export default App
