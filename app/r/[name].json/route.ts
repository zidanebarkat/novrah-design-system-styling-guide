import { NextRequest, NextResponse } from "next/server"
import { loadRegistryItem, RegistryItemNotFoundError } from "shadcn/registry"

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ name?: string }> }
) {
  const { name } = await context.params

  try {
    const item = await loadRegistryItem(name ?? "")

    return NextResponse.json(item)
  } catch (error) {
    if (error instanceof RegistryItemNotFoundError) {
      return NextResponse.json(
        { error: `Registry item "${name}" was not found.` },
        { status: 404 }
      )
    }

    console.error(error)

    return NextResponse.json(
      { error: "Failed to load registry item." },
      { status: 500 }
    )
  }
}
