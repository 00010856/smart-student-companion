export function formatTime(value: string) {
  const decimal = Number(value.split(" ")[1]);
  if (Number.isNaN(decimal)) return value;

  const totalMinutes = Math.round((decimal * 60) / 30) * 30;
  const hour = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hour).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function getRoundedDecimal(value: string) {
  const decimal = Number(value.split(" ")[1]);
  if (Number.isNaN(decimal)) return 9.5;

  const totalMinutes = Math.round((decimal * 60) / 30) * 30;
  return totalMinutes / 60;
}