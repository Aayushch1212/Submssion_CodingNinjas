
import React, { useEffect, useRef, useState } from 'react'
import { useInterviewStore } from '../state/store'

function Bubble({ role, text }: { role:'assistant'|'user', text:string }) {
  return (
    <div className={`w-full ${role==='assistant' ? 'bubble-assistant' : 'bubble-user'}`}>
      <p className="whitespace-pre-wrap text-sm">{text}</p>
    </div>
  )
}

export function Chat() {
  const { messages, stage, start, userReply, finish } = useInterviewStore()
  const [draft, setDraft] = useState('')
  const gridRef = (window as any).__gridSnapshotRef as React.MutableRefObject<number[][] | null> | undefined
  const formulaRef = (window as any).__formulaSnapshotRef as React.MutableRefObject<(string|null)[][] | null> | undefined

  const endRef = useRef<HTMLDivElement>(null)
  useEffect(()=>{ endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    if (stage === 'intro' && text.toLowerCase().startsWith('start')) start()
    else if (stage === 'finished') finish()
    else {
      const grid = gridRef?.current || []
      const formulas = formulaRef?.current || []
      userReply(text, grid, formulas)
    }
    setDraft('')
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
        {messages.map(m => <Bubble key={m.id} role={m.role} text={m.text} />)}
        <div ref={endRef} />
      </div>
      <form onSubmit={onSubmit} className="mt-3 flex gap-2">
        <input
          className="flex-1 rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
          placeholder={stage==='intro' ? 'Type "start" to begin' : 'Type your reply...'}
          value={draft}
          onChange={e=>setDraft(e.target.value)}
        />
        <button className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm">Send</button>
      </form>
    </div>
  )
}
