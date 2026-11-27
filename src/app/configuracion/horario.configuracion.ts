export const BLOQUES_HORARIO = [
  { start: '07:30', end: '08:15', recreo: false },
  { start: '08:15', end: '09:00', recreo: false },
  { start: '09:00', end: '09:45', recreo: false },
  { start: '09:45', end: '10:00', recreo: true },
  { start: '10:00', end: '10:45', recreo: false },
  { start: '10:45', end: '11:30', recreo: false },
  { start: '11:30', end: '12:15', recreo: false },
] as const;
