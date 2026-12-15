
interface HeroOverlayProps {
  onEnterGame: () => void;
}

export default function HeroOverlay({
  onEnterGame,
}: HeroOverlayProps) {
  return (
    <div className="game-menu">
      <div className="game-menu-frame" />
      <div className="game-actions">
        <button onClick={onEnterGame}>
          ENTER GAME <span>→</span>
        </button>
      </div>

      <footer className="game-footer">
        <span>UNOFFICIAL FAN-MADE TRIBUTE — NOT AFFILIATED WITH WARNER BROS. OR MAD MAX</span>
      </footer>
    </div>
  );
}
