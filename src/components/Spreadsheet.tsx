
import { useEffect, useMemo, useRef } from 'react'

type GridCell = { v: number | string | null, f?: string | null }

function seedData(): GridCell[][] {
  return [
    [{v:'ID'},{v:'Sales'},{v:'Commission'},{v:''},{v:'Lookup(Sales)'},{v:''},{v:'Sum IDs>=1003'}],
    [{v:1001},{v:100},{v:null},{v:''},{v:null},{v:''},{v:null}],
    [{v:1002},{v:200},{v:null},{v:''},{v:null},{v:''},{v:null}],
    [{v:1003},{v:30},{v:null},{v:''},{v:null},{v:''},{v:null}],
    [{v:1004},{v:60},{v:null},{v:''},{v:null},{v:''},{v:null}],
    [{v:'Enter ID here ->'},{v:''},{v:''},{v:''},{v:''},{v:''},{v:''}],
    [{v:null},{v:null},{v:null},{v:null},{v:null},{v:''},{v:null}],
  ]
}

const NONE = Symbol('NONE')

function colToLetter(n: number): string {
  let s = ''
  n = n + 1
  while (n > 0) {
    const m = (n - 1) % 26
    s = String.fromCharCode(65 + m) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

export function Spreadsheet() {
  const tableRef = useRef<HTMLTableElement>(null)
  const gridRef = useRef<(number | null)[][]>([])
  const formulaRef = useRef<(string | null)[][]>([])
  const inputRefs = useRef<HTMLInputElement[][]>([])

  // Expose snapshot to Chat
  useEffect(() => {
    ;(window as any).__gridSnapshotRef = { current: gridRef.current }
    ;(window as any).__formulaSnapshotRef = { current: formulaRef.current }
  }, [])

  const data = useMemo(() => seedData(), [])

  useEffect(() => {
    gridRef.current = data.map(row => row.map(c => (typeof c.v === 'number' ? c.v : (c.v===null? null : NONE)) as any))
    formulaRef.current = data.map(row => row.map(c => (typeof c.v === 'string' && c.v.startsWith('=') ? c.v : null) as any))
    inputRefs.current = data.map(() => [])
  }, [data])

  function evaluateRaw(r:number, c:number, raw:string): number | null {
    const upper = raw.toUpperCase().trim()
    let val: number | null = null
    // Supported mini-formulas:
    // 1) =B2*0.1
    // 2) =VLOOKUP(D2, A2:B5, 2, FALSE)
    // 3) =SUMIF(A2:A5, ">=1003", B2:B5)
    try {
      if (upper.replaceAll(' ', '') === '=B2*0.1') {
        const b2 = Number(data[1][1].v)
        val = Math.round(b2 * 0.1)
      } else if (upper.startsWith('=VLOOKUP')) {
        // Lookup ID from D2
        const d2 = Number(data[1][3].v)
        const table = [ [1001,100], [1002,40], [1003,30], [1004,60] ]
        const found = table.find(r => r[0] === d2)
        val = found ? found[1] : null
      } else if (upper.startsWith('=SUMIF')) {
        const ids = [Number(data[1][0].v), Number(data[2][0].v), Number(data[3][0].v), Number(data[4][0].v)]
        const sales = [Number(data[1][1].v), Number(data[2][1].v), Number(data[3][1].v), Number(data[4][1].v)]
        let sum = 0
        for (let i=0;i<ids.length;i++) if (ids[i] >= 1003) sum += sales[i]
        val = sum
      }
    } catch {
      val = null
    }
    return val
  }

  function commitValue(r:number, c:number, raw:string, el: HTMLInputElement) {
    if (raw.startsWith('=')) {
      // store formula and compute display value
      formulaRef.current[r][c] = raw
      const val = evaluateRaw(r,c,raw)
      gridRef.current[r][c] = (val === null || val === undefined) ? NONE as any : val
      if (val !== null && val !== undefined) {
        el.value = String(val)  // show result in cell
      }
    } else {
      formulaRef.current[r][c] = null
      const n = Number(raw)
      gridRef.current[r][c] = Number.isFinite(n) ? n : NONE as any
    }
  }

  const onBlur = (r:number, c:number, el:HTMLInputElement) => {
    commitValue(r, c, el.value.trim(), el)
  }

  const onKeyDown = (r:number, c:number, el: HTMLInputElement, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      commitValue(r, c, el.value.trim(), el)
      // move focus one row down like Excel?
      const next = inputRefs.current[r+1]?.[c]
      next?.focus()
    }
  }

  function evaluateCurrentCell() {
    const active = document.activeElement as HTMLInputElement | null
    if (!active) return
    const r = Number(active.getAttribute('data-r'))
    const c = Number(active.getAttribute('data-c'))
    if (Number.isNaN(r) || Number.isNaN(c)) return
    commitValue(r, c, active.value.trim(), active)
    active.focus()
  }

  function evaluateAll() {
    for (let r=0; r<inputRefs.current.length; r++) {
      for (let c=0; c<inputRefs.current[r]?.length || 0; c++) {
        const el = inputRefs.current[r][c]
        if (!el) continue
        const raw = el.value.trim()
        if (raw.startsWith('=') || (formulaRef.current[r] && formulaRef.current[r][c])) {
          commitValue(r, c, raw, el)
        } else {
          // still commit numeric/blank values to grid snapshot
          commitValue(r, c, raw, el)
        }
      }
    }
  }

  const colCount = data[0]?.length ?? 0
  const rowCount = data.length

  return (
    <div className="h-full bg-white border rounded-2xl p-3 shadow-sm overflow-auto">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-slate-600 flex items-center gap-2">
          <span className="tag border-slate-200 bg-slate-50">Sheet</span>
          <span>Use row <b>2</b> for tasks (C2, E2, G2). Enter lookup ID in <b>D2</b>. Press <b>Enter</b> to calculate or use buttons.</span>
        </div>
        <div className="flex gap-2">
          <button onClick={evaluateCurrentCell} className="px-3 py-1.5 text-sm rounded-lg border bg-white hover:bg-slate-50">
            Evaluate Current
          </button>
          <button onClick={evaluateAll} className="px-3 py-1.5 text-sm rounded-lg border bg-emerald-600 text-white hover:brightness-95">
            Evaluate All
          </button>
        </div>
      </div>

      <div className="overflow-auto max-h-[70vh] border rounded-lg">
        <table ref={tableRef} className="min-w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className="sticky top-0 left-0 z-20 bg-slate-100 border border-slate-200 w-10 text-center select-none">#</th>
              {Array.from({ length: colCount }).map((_, c) => (
                <th
                  key={c}
                  className="sticky top-0 z-10 bg-slate-100 border border-slate-200 px-2 py-1 text-center font-medium select-none"
                >
                  {colToLetter(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, r) => (
              <tr key={r}>
                <th className="sticky left-0 z-10 bg-slate-100 border border-slate-200 w-10 text-center font-normal select-none">
                  {r+1}
                </th>
                {row.map((cell, c) => (
                  <td key={c} className="border border-slate-200 p-1">
                    <input
                      ref={(el) => { if (el) { inputRefs.current[r] = inputRefs.current[r] || []; inputRefs.current[r][c] = el; } }}
                      data-r={r}
                      data-c={c}
                      defaultValue={cell.v === NONE ? '' : String(cell.v)}
                      onBlur={(e)=>onBlur(r,c,e.currentTarget)}
                      onKeyDown={(e)=>onKeyDown(r,c,e.currentTarget as HTMLInputElement, e)}
                      className="w-40 px-2 py-1 outline-none rounded border border-transparent focus:border-emerald-300"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500 mt-2">
        PoC formula support: =B2*0.1, VLOOKUP(D2, A2:B5, 2, FALSE), SUMIF(A2:A5, "&gt;=1003", B2:B5). Press <b>Enter</b> to compute a cell or use the buttons above.
      </p>
    </div>
  )
}
