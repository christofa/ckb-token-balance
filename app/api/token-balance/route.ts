import { NextRequest, NextResponse } from "next/server"
import { ccc } from "@ckb-ccc/core"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const address = searchParams.get("address")
    const tokenArgs = searchParams.get("tokenArgs")

    if (!address || !tokenArgs) {
      return NextResponse.json(
        { error: "address and tokenArgs are required" },
        { status: 400 }
      )
    }

    // Connect to public CKB testnet
    const client = new ccc.ClientPublicTestnet()

    // Convert address string to lock script
    const { script: lockScript } = await ccc.Address.fromString(
      address,
      client
    )

    // Build the token type script from the tokenArgs
    const tokenType = await ccc.Script.fromKnownScript(
      client,
      ccc.KnownScript.XUdt,
      tokenArgs as `0x${string}`
    )

    // Find all cells belonging to this address with this token type
    let totalBalance = 0n
    const tokenCells: { txHash: string; amount: string }[] = []

    const collector = client.findCellsByLockAndType(
      lockScript,
      tokenType,
      true
    )

    for await (const cell of collector) {
      if (!cell.outputData || cell.outputData === "0x") continue

      // Read amount from cell data (little-endian bytes → BigInt)
      const amount = ccc.numLeFromBytes(cell.outputData)
      totalBalance += amount

      tokenCells.push({
        txHash: cell.outPoint.txHash,
        amount: amount.toString(),
      })
    }

    return NextResponse.json({
      address,
      tokenArgs,
      totalBalance: totalBalance.toString(),
      cellCount: tokenCells.length,
      cells: tokenCells,
    })

  } catch (err: any) {
    console.error("Token balance error:", err.message)
    return NextResponse.json(
      { error: err.message || "Something went wrong" },
      { status: 500 }
    )
  }
}