
import FootballPlayer from "./FootballPlayer";

interface FootballFieldProps {
  yards: number;
  running: boolean;
}

export default function FootballField({
  yards,
  running,
}: FootballFieldProps) {
  const pixelsPerYard = 12;
  const offset = yards * pixelsPerYard;

  // Only draw the 40 sections around the player. They're numbered
  // from the start of the game so the field doesn't jump back after 100 yards.
  const currentSection = Math.floor(yards / 10);
  const firstSection = Math.max(0, currentSection - 10);

  const sections = Array.from(
    { length: 40 },
    (_, index) => firstSection + index
  );

  return (
    <div className="field-container">

      <div className="stadium-top">
        <span>DEEP ROUTE STADIUM</span>
      </div>

      <div className="football-field">

        {/* Slides left as you gain yards */}
        <div
          className="field-track"
          style={{
            transform: `translateX(-${offset}px)`,
            width: "100%",
          }}
        >
          {sections.map((section) => {
            // Numbers go 10, 20 ... 50 ... 20, 10 like a real field
            const position = section % 10;
            const number =
              Math.min(position, 10 - position) * 10;

            const touchdown = position === 0;

            return (
              <div
                key={section}
                className={`yard-section ${
                  section % 2 === 0
                    ? "grass-light"
                    : "grass-dark"
                } ${touchdown ? "touchdown-line" : ""}`}
                style={{
                  position: "absolute",
                  left: section * 10 * pixelsPerYard,
                }}
              >
                <span className="yard-number-top">
                  {touchdown ? "TD" : number}
                </span>

                <span className="yard-number-bottom">
                  {touchdown ? "TD" : number}
                </span>

                <div className="hash-marks hash-top" />
                <div className="hash-marks hash-bottom" />
              </div>
            );
          })}
        </div>

        <div className="sideline sideline-top" />
        <div className="sideline sideline-bottom" />

        {/* Player stays put while the field moves */}
        <div className="player-position">
          <FootballPlayer running={running} />

          <div className="player-yardage">
            {yards} YDS
          </div>
        </div>
      </div>

      <div className="stadium-bottom" />
    </div>
  );
}
