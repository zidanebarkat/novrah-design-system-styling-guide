# Test your registry

After your registry is being served, test it with the same CLI commands that other developers will use.

## Using URL

Use the catalog URL for commands that discover items, like `list` and `search`. Use item URLs for commands that read or install a specific item, like `view` and `add`.

### List items

Start by confirming that the registry catalog can be discovered.

```bash
npx shadcn@latest list http://localhost:3000/r/registry.json
```

### Search items

Search the registry by query.

```bash
npx shadcn@latest search http://localhost:3000/r/registry.json --query button
```

### View an item

Then view one registry item by name.

```bash
npx shadcn@latest view http://localhost:3000/r/button.json
```

### Add an item

To test the install flow, run `add` from a project where you want to install the item.

```bash
npx shadcn@latest add http://localhost:3000/r/button.json
```

## Using namespace

### Add the registry

You can also test your registry with a namespace. From a project with a `components.json` file, add your registry URL template to the project.

```bash
npx shadcn@latest registry add @acme=http://localhost:3000/r/{name}.json
```

The `{name}` placeholder must resolve to an item JSON file. For example, `@acme/button` resolves to `http://localhost:3000/r/button.json`. The catalog is still served separately at `http://localhost:3000/r/registry.json`.

### List items

Then list the items in your registry.

```bash
npx shadcn@latest list @acme
```

### Search items

Search the registry by query.

```bash
npx shadcn@latest search @acme --query button
```

### View an item

View one registry item by name.

```bash
npx shadcn@latest view @acme/button
```

### Add an item

To test the install flow, run `add` from a project where you want to install the item.

```bash
npx shadcn@latest add @acme/button
```

See the [Namespaced Registries](./registry/namespace.md) docs for more information.
