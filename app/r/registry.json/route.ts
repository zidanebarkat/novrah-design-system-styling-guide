import { NextRequest, NextResponse } from "next/server"
import { loadRegistry } from "shadcn/registry"

export async function GET(request: NextRequest) {
  try {
    const registry = await loadRegistry()

    return NextResponse.json(registry)
  } catch (error) {
    console.error(error)

    return NextResponse.json({ error: "Failed to load registry." }, { status: 500 })
  }
}
