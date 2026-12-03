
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

  // Render nearby yard sections as the player advances.
  // Absolute section numbers prevent the field from
  // jumping backward when crossing 100 yards.
  const currentSection = Math.floor(yards / 10);
  const firstSection = Math.max(0, currentSection - 10);

  const sections = Array.from(
    { length: 40 },
    (_, index) => firstSection + index
  );

  return (
    <div className="field-container">

      {/* Stadium seating */}
      <div className="stadium-top">
        <span>DEEP ROUTE STADIUM</span>
      </div>

      {/* Playing surface */}
      <div className="football-field">

        {/* Endless scrolling field */}
        <div
          className="field-track"
          style={{
            transform: `translateX(-${offset}px)`,
            width: "100%",
          }}
        >
          {sections.map((section) => {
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
                {/* Yard line numbers */}
                <span className="yard-number-top">
                  {touchdown ? "TD" : number}
                </span>

                <span className="yard-number-bottom">
                  {touchdown ? "TD" : number}
                </span>

                {/* Field hash marks */}
                <div className="hash-marks hash-top" />
                <div className="hash-marks hash-bottom" />
              </div>
            );
          })}
        </div>

        {/* Sidelines */}
        <div className="sideline sideline-top" />
        <div className="sideline sideline-bottom" />

        {/* Football player */}
        <div className="player-position">
          <FootballPlayer running={running} />

          <div className="player-yardage">
            {yards} YDS
          </div>
        </div>
      </div>

      {/* Bottom stadium seating */}
      <div className="stadium-bottom" />
    </div>
  );
}
