import TokenBalance from "@/components/TokenBalance"

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">
            CKB Token Balance
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Fetch token balances from the CKB testnet via API
          </p>
        </div>
        <TokenBalance />
      </div>
    </main>
  )
}