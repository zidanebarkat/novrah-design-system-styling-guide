# Registry Schema Reference

## registry.json schema

The root `registry.json` must conform to the registry schema specification:

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "string",
  "homepage": "string",
  "items": [
    {
      "name": "string",
      "type": "registry:ui | registry:block | registry:hook | registry:lib | registry:registry",
      "title": "string",
      "description": "string",
      "dependencies": ["string"],
      "registryDependencies": ["string"],
      "files": [
        {
          "path": "string",
          "type": "string"
        }
      ]
    }
  ],
  "include": ["string"]
}
```

## registry-item schema

Each registry item must conform to the registry-item schema specification:

```json
{
  "name": "string",
  "type": "string",
  "title": "string",
  "description": "string",
  "dependencies": ["string"],
  "registryDependencies": ["string"],
  "files": [
    {
      "path": "string",
      "type": "string"
    }
  ]
}
```

## File types

- `registry:ui` — UI component (e.g. `components/ui/button.tsx`)
- `registry:block` — Block / page section
- `registry:hook` — Custom React hook
- `registry:lib` — Utility library file
- `registry:registry` — Nested registry reference
