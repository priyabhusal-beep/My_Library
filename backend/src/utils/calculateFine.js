export function calculateFine(dueDate, returnDate, finePerDay = 5) {
  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  if (
    Number.isNaN(due.getTime()) ||
    Number.isNaN(returned.getTime())
  ) {
    throw new Error("Invalid date supplied");
  }

  if (returned <= due) {
    return 0;
  }

  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  const overdueTime = returned.getTime() - due.getTime();
  const overdueDays = Math.ceil(overdueTime / millisecondsPerDay);

  return overdueDays * finePerDay;
}