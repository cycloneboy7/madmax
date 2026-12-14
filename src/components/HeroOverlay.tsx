
interface HeroOverlayProps {
  onEnterGame: () => void;
}

export default function HeroOverlay({
  onEnterGame,
}: HeroOverlayProps) {
  return (
    <div className="game-menu">
      <div className="game-menu-frame" />

      <section className="game-title">
        <h1>Mad Max:Furry Road</h1>
      </section>

      <div className="game-actions">
        <button onClick={onEnterGame}>
          ENTER GAME <span>→</span>
        </button>
      </div>

      <footer className="game-footer">
        <span>AN OPEN ROAD EXPERIENCE</span>
      </footer>
    </div>
  );
}
