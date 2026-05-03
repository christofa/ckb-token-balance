"use client"

import { useState } from "react"

type TokenData = {
  address: string
  tokenArgs: string
  totalBalance: string
  cellCount: number
  cells: { txHash: string; amount: string }[]
}

export default function TokenBalance() {
  const [address, setAddress] = useState("")
  const [tokenArgs, setTokenArgs] = useState("")
  const [data, setData] = useState<TokenData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleCheck = async () => {
    if (!address.trim() || !tokenArgs.trim()) return

    setLoading(true)
    setError("")
    setData(null)

    try {
      const res = await fetch(
        `/api/token-balance?address=${encodeURIComponent(address)}&tokenArgs=${encodeURIComponent(tokenArgs)}`
      )
      const json = await res.json()

      if (!res.ok) throw new Error(json.error)

      setData(json)
    } catch (err: any) {
      setError(err.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h2 className="text-lg font-bold text-gray-900 mb-1">
        CKB Token Balance Checker
      </h2>
      <p className="text-sm text-gray-400 mb-5">
        Enter a CKB testnet address and token ID to check balance
      </p>

      <div className="flex flex-col gap-3 mb-4">
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">
            CKB Address
          </label>
          <input
            type="text"
            placeholder="ckt1qzda0cr08m85hc..."
            value={address}
            onChange={e => setAddress(e.target.value)}
            className="w-full border border-gray-200 rounded-xl p-3
                       text-sm text-black focus:outline-none focus:ring-2
                       focus:ring-teal-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">
            Token Args (xUDT ID)
          </label>
          <input
            type="text"
            placeholder="0x7de82d61a7eb2ec82b...00000000"
            value={tokenArgs}
            onChange={e => setTokenArgs(e.target.value)}
            className="w-full border border-gray-200 rounded-xl p-3
                       text-sm text-black focus:outline-none focus:ring-2
                       focus:ring-teal-400"
          />
        </div>

        <button
          onClick={handleCheck}
          disabled={loading || !address.trim() || !tokenArgs.trim()}
          className="bg-teal-500 text-white font-bold py-2.5 px-6
                     rounded-xl hover:bg-teal-600 transition-all
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Fetching from chain..." : "Check Balance"}
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200
                        rounded-xl text-sm text-red-600">
          ❌ {error}
        </div>
      )}

      {/* Results */}
      {data && (
        <div className="flex flex-col gap-3 mt-2">

          {/* Total balance card */}
          <div className="p-5 bg-teal-50 border border-teal-200 rounded-xl">
            <p className="text-xs font-semibold text-teal-600 uppercase
                          tracking-wide mb-1">
              Total Balance
            </p>
            <p className="text-4xl font-extrabold text-teal-600">
              {Number(data.totalBalance).toLocaleString()}
            </p>
            <p className="text-sm text-teal-500 mt-1">
              tokens across {data.cellCount} cell
              {data.cellCount !== 1 ? "s" : ""}
            </p>
          </div>

          {/* No tokens found */}
          {data.cellCount === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">
              No token cells found for this address and token ID.
            </p>
          )}

          {/* Individual cells */}
          {data.cells.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500
                            uppercase tracking-wide mb-2">
                Token Cells
              </p>
              {data.cells.map((cell, i) => (
                <div
                  key={i}
                  className="p-3 bg-gray-50 rounded-xl border
                             border-gray-100 mb-2 last:mb-0"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-500">
                      Cell #{i + 1}
                    </span>
                    <span className="text-sm font-bold text-gray-900">
                      {Number(cell.amount).toLocaleString()} tokens
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 break-all">
                    TX: {cell.txHash}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}