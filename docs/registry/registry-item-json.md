# Registry Item Schema Reference

Each registry item must conform to the registry-item schema specification.

## Properties

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `name` | string | Yes | Unique item name |
| `type` | string | Yes | Item type (e.g. `registry:ui`, `registry:block`, `registry:hook`) |
| `title` | string | No | Human-readable title |
| `description` | string | No | Item description |
| `dependencies` | string[] | No | npm package dependencies |
| `registryDependencies` | string[] | No | Other registry items this depends on |
| `files` | File[] | Yes | Files included in the item |

## File object

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `path` | string | Yes | Path to the file |
| `type` | string | Yes | File type (e.g. `registry:ui`, `registry:hook`) |

## Example

```json
{
  "name": "button",
  "type": "registry:ui",
  "title": "Button",
  "description": "A clickable button with variants and sizes.",
  "dependencies": ["class-variance-authority", "clsx", "tailwind-merge"],
  "registryDependencies": [],
  "files": [
    {
      "path": "components/ui/button.tsx",
      "type": "registry:ui"
    }
  ]
}
```
