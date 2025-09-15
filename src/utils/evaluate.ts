
import type { Stage, Task, TaskResult } from '../types'
import { inferNextStage, nextPromptForStage } from './flow'

const clamp = (x:number) => Math.max(0, Math.min(100, x))

export function evaluateAll(stage: Stage, tasks: Task[], grid: number[][], formulas: (string|null)[][], userText: string): { results: TaskResult[], nextStage: Stage, followup: string } {
  let scored: TaskResult[] = []
  const t = userText.trim().toLowerCase()

  if (stage === 'baseline') {
    scored = [
      scoreFreeText(tasks.find(t=>t.tag==='abs-ref')!, t, ['absolute','$','f4','locks column or row'], ['relative reference','copy formula'], 40),
      scoreFreeText(tasks.find(t=>t.tag==='lookup')!, t, ['vlookup','index','match','xlookup','left lookup problem'], ['table array','approximate match'], 40),
      scoreFreeText(tasks.find(t=>t.tag==='count-fn')!, t, ['count','counta','countif','numbers only','non-empty'], [], 20),
    ]
  }

  if (stage === 'hands_on') {
    const t4 = tasks.find(t=>t.tag==='commission')!
    const t5 = tasks.find(t=>t.tag==='vlookup-cell')!
    const t6 = tasks.find(t=>t.tag==='sumif')!
    scored = [
      scoreCellCheck(t4, grid, formulas),
      scoreCellCheck(t5, grid, formulas),
      scoreCellCheck(t6, grid, formulas),
    ]
  }

  if (stage === 'scenario') {
    const t7 = tasks.find(t=>t.tag==='data-clean')!
    scored = [ scoreFreeText(t7, t, ['trim','clean','text to columns','remove duplicates','date format','pivot','power query','flash fill'], [], 100) ]
  }

  const next = inferNextStage(stage, userText)
  const followup = next === 'finished' ? 'Type any message to generate your summary.' : nextPromptForStage(next)
  return { results: mergeResults(scored), nextStage: next, followup }
}

function mergeResults(newOnes: TaskResult[]): TaskResult[] {
  return newOnes
}

function scoreFreeText(task: Task, user: string, mustOneOf: string[], niceToHave: string[], weight: number): TaskResult {
  let score = 0
  let hits = 0
  for (const kw of mustOneOf) if (user.includes(kw)) hits++
  const base = hits / Math.max(1, mustOneOf.length)
  score = base * weight
  for (const extra of niceToHave) if (user.includes(extra)) score += 5
  return { id: task.id, tag: task.tag, score: clamp(score), notes: hits ? 'Good coverage.' : 'Key concepts missing.' }
}

function scoreCellCheck(task: Task, grid: number[][], formulas: (string|null)[][]): TaskResult {
  if (!task.check) return { id: task.id, tag: task.tag, score: 0, notes: 'No check configured' }
  const { row, col, expected } = task.check
  const v = safeGet(grid, row, col)
  const f = (formulas[row] && formulas[row][col]) || ''
  let score = 0
  let notes = ''
  if (v === expected) { score = 70; notes = 'Correct value' } else { notes = `Expected ${expected}, got ${v ?? 'blank'}` }
  if (task.formulaHint && f && f.toUpperCase().includes(task.formulaHint.toUpperCase())) {
    score += 30
    notes += '; correct formula signature'
  } else if (task.formulaHint && f) {
    notes += '; formula present but signature differs'
  } else if (task.formulaHint && !f) {
    notes += '; value appears hardcoded'
  }
  return { id: task.id, tag: task.tag, score: clamp(score), notes }
}

function safeGet(grid: any[][], r: number, c: number) {
  try { return grid?.[r]?.[c] } catch { return undefined }
}
