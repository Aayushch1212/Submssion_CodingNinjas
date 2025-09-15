
import type { Message, Stage, Task } from '../types'

export const initialAssistantGreeting: Message = {
  id: 'greet-1',
  role: 'assistant',
  text: `Hi, I'm your Excel Interviewer. We'll proceed in stages: a quick baseline quiz, a hands-on task on the sheet (right), then a scenario question. Reply in the chat when you're ready. Type "start" to begin.`,
  ts: Date.now()
}

export function nextPromptForStage(stage: Stage): string {
  if (stage === 'baseline') {
    return [
      'Baseline:',
      '1) What does absolute reference mean in Excel?',
      '2) When would you use VLOOKUP vs INDEX/MATCH?',
      '3) What is the difference between COUNT, COUNTA, and COUNTIF?'
    ].join('\n')
  }
  if (stage === 'hands_on') {
    return [
      'Hands-on Task:',
      'On the sheet: Column A has IDs, Column B has Sales.',
      'a) In C2, compute 10% commission = B2 * 0.10 and fill down.',
      'b) In E2, use VLOOKUP to fetch Sales for ID in D2.',
      'c) In G2, sum Sales for IDs >= 1003.',
      'When done, type "done".'
    ].join('\n')
  }
  if (stage === 'scenario') {
    return [
      'Scenario:',
      'You receive a messy CSV: inconsistent date formats, extra spaces, and duplicate rows.',
      'Explain briefly how you would clean and summarize monthly revenue in Excel.'
    ].join('\n')
  }
  return 'Type "start" to begin.'
}

export const initialTasks: Task[] = [
  { id: 't1', tag: 'abs-ref', description: 'Understands absolute vs relative references ($)' },
  { id: 't2', tag: 'lookup', description: 'Understands VLOOKUP / INDEX-MATCH' },
  { id: 't3', tag: 'count-fn', description: 'Understands COUNT/COUNTA/COUNTIF' },
  { id: 't4', tag: 'commission', description: 'Compute commission in C2', check: { row: 1, col: 2, expected: 10 }, formulaHint: 'B2*0.1' },
  { id: 't5', tag: 'vlookup-cell', description: 'VLOOKUP in E2 returns Sales for D2', check: { row: 1, col: 4, expected: 40 }, formulaHint: 'VLOOKUP' },
  { id: 't6', tag: 'sumif', description: 'Sum Sales for IDs >= 1003 in G2', check: { row: 1, col: 6, expected: 90 }, formulaHint: 'SUMIF' },
  { id: 't7', tag: 'data-clean', description: 'Explains cleaning: TRIM, TEXT/DATE, Remove Duplicates, Pivot' }
]

export function inferNextStage(current: Stage, userText: string): Stage {
  const t = userText.trim().toLowerCase()
  if (current === 'baseline') return 'hands_on'
  if (current === 'hands_on' && (t.includes('done') || t.includes('complete'))) return 'scenario' as Stage
  if (current === 'hands_on') return 'hands_on'
  if (current === 'scenario') return 'finished'
  return 'baseline'
}
