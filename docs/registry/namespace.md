# Namespaced Registries

You can access a registry using a namespace prefix instead of full URLs.

## Add a namespace

From a project with a `components.json` file:

```bash
npx shadcn@latest registry add @acme=http://localhost:3000/r/{name}.json
```

Or manually in `components.json`:

```json
{
  "registries": {
    "@acme": "https://acme.com/r/{name}.json"
  }
}
```

The `{name}` placeholder must resolve to an item JSON file. For example, `@acme/button` resolves to `http://localhost:3000/r/button.json`. The catalog is still served separately at `http://localhost:3000/r/registry.json`.

## Commands with namespace

```bash
npx shadcn@latest list @acme
npx shadcn@latest search @acme --query button
npx shadcn@latest view @acme/button
npx shadcn@latest add @acme/button
```

## Registry Index

If your registry is open source and publicly available, you can submit your namespace to the official registry index. This lets users add your namespace by name instead of pasting the full URL template.
