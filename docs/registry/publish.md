# Publish your registry

To make your registry available to other developers, publish your project to a public URL. Once deployed, users can install items directly from item URLs, or they can add your registry as a namespace in their project.

## Share namespace setup instructions

If you want users to install items with a namespace like `@acme/button`, tell them to add your registry URL template to their project. The `{name}` placeholder is replaced by the item name when the CLI resolves the registry item.

The template must resolve to item JSON files. For example, `@acme/button` resolves to `https://acme.com/r/button.json`. Your registry catalog should still be served separately at `https://acme.com/r/registry.json`.

They can add the namespace with the CLI.

```bash
npx shadcn@latest registry add @acme=https://acme.com/r/{name}.json
```

Or they can add it manually under the `registries` field in their `components.json` file.

```json title="components.json" showLineNumbers
{
  "registries": {
    "@acme": "https://acme.com/r/{name}.json"
  }
}
```

Users can then consume items from your registry by namespace.

```bash
npx shadcn@latest add @acme/button
```

## Add your namespace to the registry index

If your registry is open source and publicly available, you can submit your namespace to the official registry index. This lets users add your namespace by name instead of pasting the full URL template.

See the [Registry Index](./registry/registry-index.md) docs for the submission requirements.
