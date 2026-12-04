
import FootballPlayer from "./FootballPlayer";

interface FootballFieldProps {
  ballOn: number;
  running: boolean;
}

// Has to match the 120px section width in globals.css
const PIXELS_PER_YARD = 12;

// Yard lines from our goal line (0) up to the opponent's 10 (90)
const YARD_LINES = Array.from({ length: 10 }, (_, index) => index * 10);

// "OWN 20", "50", "OPP 35" like a real broadcast
function spotLabel(ballOn: number) {
  if (ballOn >= 100) return "END ZONE";
  if (ballOn === 50) return "50";
  return ballOn < 50 ? `OWN ${ballOn}` : `OPP ${100 - ballOn}`;
}

export default function FootballField({
  ballOn,
  running,
}: FootballFieldProps) {
  // Slide the field so the ball's yard line sits under the player.
  // The extra 10 yards is our end zone at the start of the track.
  const offset = (ballOn + 10) * PIXELS_PER_YARD;

  return (
    <div className="field-container">

      <div className="stadium-top">
        <span>DEEP ROUTE STADIUM</span>
      </div>

      <div className="football-field">

        {/* End zone, 100 yards of grass, end zone */}
        <div
          className="field-track"
          style={{ transform: `translateX(-${offset}px)` }}
        >
          <div className="end-zone end-zone-own" />

          {YARD_LINES.map((yardLine) => {
            // Numbers go 10, 20 ... 50 ... 20, 10 like a real field
            const number = yardLine <= 50 ? yardLine : 100 - yardLine;

            return (
              <div
                key={yardLine}
                className={`yard-section ${
                  (yardLine / 10) % 2 === 0 ? "grass-light" : "grass-dark"
                } ${yardLine === 0 ? "goal-line" : ""}`}
              >
                {yardLine > 0 && (
                  <>
                    <span className="yard-number-top">{number}</span>
                    <span className="yard-number-bottom">{number}</span>
                  </>
                )}

                <div className="hash-marks hash-top" />
                <div className="hash-marks hash-bottom" />
              </div>
            );
          })}

          <div className="end-zone end-zone-opp" />

          <div className="sideline sideline-top" />
          <div className="sideline sideline-bottom" />
        </div>

        {/* Player stays put while the field moves */}
        <div className="player-position">
          <FootballPlayer running={running} />

          <div className="ball-spot">{spotLabel(ballOn)}</div>
        </div>
      </div>

      <div className="stadium-bottom" />
    </div>
  );
}
