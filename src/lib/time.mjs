const zone = "Africa/Casablanca";
export function casablancaParts(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(
    parts
      .filter((x) => x.type !== "literal")
      .map((x) => [x.type, Number(x.value)]),
  );
}
// Find the instant for local midnight using the timezone database, including Ramadan changes.
export function localInstant(year, month, day) {
  const target = Date.UTC(year, month - 1, day);
  let guess = target;
  for (let i = 0; i < 4; i++) {
    const p = casablancaParts(new Date(guess));
    const local = Date.UTC(
      p.year,
      p.month - 1,
      p.day,
      p.hour,
      p.minute,
      p.second,
    );
    guess += target - local;
  }
  return guess;
}
export function relationshipDuration(now = new Date()) {
  const p = casablancaParts(now);
  if (now.getTime() < localInstant(2023, 12, 7)) return [0, 0, 0, 0, 0, 0];
  let months = (p.year - 2023) * 12 + p.month - 12;
  if (p.day < 7) months--;
  const total = 2023 * 12 + 11 + months;
  const year = Math.floor(total / 12),
    month = (total % 12) + 1;
  // Calendar days, then actual elapsed clock time since the last local midnight.
  const days = Math.round(
    (Date.UTC(p.year, p.month - 1, p.day) - Date.UTC(year, month - 1, 7)) /
      86400000,
  );
  const seconds = Math.floor(
    (now.getTime() - localInstant(p.year, p.month, p.day)) / 1000,
  );
  return [
    Math.floor(months / 12),
    months % 12,
    days,
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
}
export function countdownParts(target, now = Date.now()) {
  const seconds = Math.max(0, Math.ceil((Date.parse(target) - now) / 1000));
  return [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
}
