
import React from 'react'
import { Chat } from './components/Chat'
import { Spreadsheet } from './components/Spreadsheet'
import { useInterviewStore } from './state/store'

export default function App() {
  const stage = useInterviewStore(s => s.stage)
  return (
    <div className="h-screen grid grid-rows-[auto,1fr]">
      <header className="px-5 py-3 border-b bg-white/70 backdrop-blur">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-lg font-semibold">AI-Powered Excel Mock Interviewer · PoC</h1>
          <div className="text-sm text-slate-600">Stage: <span className="font-medium">{stage}</span></div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-4 p-4">
        <section className="flex flex-col gap-3 min-h-0">
          <Chat />
        </section>
        <section className="min-h-0">
          <Spreadsheet />
        </section>
      </main>
    </div>
  )
}
