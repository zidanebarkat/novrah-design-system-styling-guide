# Registry Index

If your registry is open source and publicly available, you can submit your namespace to the official registry index. This lets users add your namespace by name instead of pasting the full URL template.

## Submission requirements

Your registry must:

1. Be publicly accessible at a stable URL
2. Serve a valid `registry.json` catalog
3. Serve individual item JSON files at `/{name}.json`
4. Have unique, non-conflicting item names

Once submitted and approved, users can add your namespace by name:

```bash
npx shadcn@latest registry add @your-namespace
```
