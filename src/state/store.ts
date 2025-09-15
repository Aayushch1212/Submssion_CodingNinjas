
import { create } from 'zustand'
import type { Message, Stage, TaskResult } from '../types'
import { initialAssistantGreeting, nextPromptForStage, initialTasks } from '../utils/flow'
import { evaluateAll } from '../utils/evaluate'

type Store = {
  stage: Stage
  messages: Message[]
  tasks: typeof initialTasks
  results: TaskResult[]
  start: () => void
  userReply: (text: string, gridSnapshot: number[][], formulaSnapshot: (string | null)[][]) => void
  finish: () => void
  reset: () => void
}

export const useInterviewStore = create<Store>((set, get) => ({
  stage: 'intro',
  messages: [initialAssistantGreeting],
  tasks: initialTasks,
  results: [],
  start: () => {
    const m = get().messages.concat({
      id: crypto.randomUUID(),
      role: 'assistant',
      text: nextPromptForStage('baseline'),
      ts: Date.now()
    })
    set({ stage: 'baseline', messages: m })
  },
  userReply: (text, grid, formulas) => {
    const state = get()
    const user: Message = { id: crypto.randomUUID(), role: 'user', text, ts: Date.now() }
    const msgs = state.messages.concat(user)

    // Evaluate on each user reply (rule-based PoC)
    const evalOut = evaluateAll(state.stage, state.tasks, grid, formulas, text)
    const assistant: Message = { id: crypto.randomUUID(), role: 'assistant', text: evalOut.followup, ts: Date.now() }

    set({
      messages: msgs.concat(assistant),
      results: evalOut.results,
      stage: evalOut.nextStage
    })
  },
  finish: () => {
    const summary = generateSummary(get().results)
    const assistant: Message = { id: crypto.randomUUID(), role: 'assistant', text: summary, ts: Date.now() }
    set({ stage: 'finished', messages: get().messages.concat(assistant) })
  },
  reset: () => set({
    stage: 'intro',
    messages: [initialAssistantGreeting],
    results: [],
    tasks: initialTasks
  })
}))

function generateSummary(results: TaskResult[]): string {
  if (!results.length) return "No tasks were evaluated."
  const avg = (results.reduce((a,r)=>a+r.score,0) / results.length).toFixed(1)
  const strengths = results.filter(r=>r.score>=80).map(r=>r.tag)
  const gaps = results.filter(r=>r.score<60).map(r=>r.tag)
  return [
    `Thanks for completing the mock interview. Here's your summary:`,
    ``,
    `• Overall score: ${avg}/100`,
    `• Strengths: ${strengths.length ? strengths.join(', ') : '—'}`,
    `• Improvement areas: ${gaps.length ? gaps.join(', ') : '—'}`,
    ``,
    `Next steps: Practice with absolute references ($), lookup functions (VLOOKUP/XLOOKUP), and Pivot basics.`
  ].join('\n')
}
