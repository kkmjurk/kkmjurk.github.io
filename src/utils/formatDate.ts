import { format, isValid, parseISO } from 'date-fns'

export function formatDate(date: string): string {
  if (!date) {
    return 'Unknown'
  }

  const parsedDate = parseISO(date)

  if (!isValid(parsedDate)) {
    return 'Unknown'
  }

  return format(parsedDate, 'MMMM d, yyyy')
}
