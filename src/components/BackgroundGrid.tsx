export default function BackgroundGrid() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden opacity-15 flex border-l border-white-20">
      {[...Array(5)].map((_, colIdx) => (
        <div key={colIdx} className="flex-1 h-full border-r border-white-20 relative">
          <div className="absolute inset-0 flex flex-col justify-start">
            {[...Array(80)].map((_, rowIdx) => (
              <div
                key={rowIdx}
                className="w-full border-t border-white-20 relative"
                style={{ height: '240px' }}
              >
                {/* Glowing Dot on intersection (top-right of cell) */}
                <div 
                  className="absolute -top-[3px] -right-[3px] w-1.5 h-1.5 rounded-full bg-accent"
                  style={{ boxShadow: '0 0 8px var(--accent)' }}
                />
                
                {/* For the first column, also place a dot on the left edge intersection */}
                {colIdx === 0 && (
                  <div 
                    className="absolute -top-[3px] -left-[3px] w-1.5 h-1.5 rounded-full bg-accent"
                    style={{ boxShadow: '0 0 8px var(--accent)' }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
