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

    const client = new ccc.ClientPublicTestnet()

    const { script: lockScript } = await ccc.Address.fromString(
      address,
      client
    )

    const tokenType = await ccc.Script.fromKnownScript(
      client,
      ccc.KnownScript.XUdt,
      tokenArgs as `0x${string}`
    )

    let totalBalance = BigInt(0)
    const tokenCells: { txHash: string; amount: string }[] = []

    // Find all cells with this token type
    const collector = client.findCellsByType(tokenType, true)

    for await (const cell of collector) {
      // Filter — only keep cells belonging to our address
      if (cell.cellOutput.lock.args !== lockScript.args) continue
      if (cell.cellOutput.lock.codeHash !== lockScript.codeHash) continue

      if (!cell.outputData || cell.outputData === "0x") continue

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