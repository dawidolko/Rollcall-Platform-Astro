/*
 * Computes neutral parliamentary hemicycle SVG coordinates for chamber seat counts.
 * Seats are listed club by club; the colour of each club comes from the muted palette in names.ts.
 */

export interface HemicycleSeat {
  x: number;
  y: number;
  club: string;
  toneIndex: number;
}

export interface ClubSeatCount {
  id: string;
  membersCount: number;
}

export function buildHemicycle(clubs: readonly ClubSeatCount[], rows = 10): HemicycleSeat[] {
  const totalSeats = clubs.reduce((sum, club) => sum + Math.max(0, club.membersCount), 0);
  if (totalSeats === 0) return [];

  const innerRadius = 110;
  const outerRadius = 250;
  const centerX = 280;
  const centerY = 270;

  const radii = Array.from(
    { length: rows },
    (_, row) => innerRadius + (row * (outerRadius - innerRadius)) / Math.max(1, rows - 1),
  );
  const totalArc = radii.reduce((sum, r) => sum + r, 0);
  const perRow = radii.map((r) => Math.max(1, Math.round((r / totalArc) * totalSeats)));

  let assigned = perRow.reduce((sum, count) => sum + count, 0);
  while (assigned < totalSeats) {
    perRow[perRow.length - 1] += 1;
    assigned += 1;
  }
  while (assigned > totalSeats) {
    for (let i = perRow.length - 1; i >= 0 && assigned > totalSeats; i -= 1) {
      if (perRow[i] > 1) {
        perRow[i] -= 1;
        assigned -= 1;
      }
    }
  }

  const rawPoints: Array<{ x: number; y: number; angle: number; radius: number }> = [];
  for (let row = 0; row < rows; row += 1) {
    const count = perRow[row];
    const r = radii[row];
    for (let seat = 0; seat < count; seat += 1) {
      const fraction = count === 1 ? 0.5 : seat / (count - 1);
      const angle = Math.PI - fraction * Math.PI;
      rawPoints.push({
        x: Math.round((centerX + r * Math.cos(angle)) * 10) / 10,
        y: Math.round((centerY - r * Math.sin(angle)) * 10) / 10,
        angle,
        radius: r,
      });
    }
  }

  rawPoints.sort((a, b) => b.angle - a.angle || a.radius - b.radius);

  const clubStream: Array<{ club: string; toneIndex: number }> = [];
  clubs.forEach((club, index) => {
    for (let i = 0; i < club.membersCount; i += 1) {
      clubStream.push({ club: club.id, toneIndex: index % 12 });
    }
  });

  return rawPoints.slice(0, clubStream.length).map((point, index) => ({
    x: point.x,
    y: point.y,
    club: clubStream[index].club,
    toneIndex: clubStream[index].toneIndex,
  }));
}
