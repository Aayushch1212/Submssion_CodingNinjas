
export type Role = 'assistant' | 'user'
export type Stage = 'intro' | 'baseline' | 'hands_on' | 'scenario' | 'finished'

export type Message = {
  id: string
  role: Role
  text: string
  ts: number
}

export type Task = {
  id: string
  tag: string
  description: string
  // Expected cell & value for automatic checks
  check?: { row: number, col: number, expected: number }
  // Optional formula signature to detect (e.g., VLOOKUP, SUMIF)
  formulaHint?: string
}

export type TaskResult = {
  id: string
  tag: string
  score: number  // 0..100
  notes: string
}
