# Thumbnail Rules

## File Naming

Use a theme-specific base filename for the latest thumbnail.

Examples:

- `fraction-over-one.png`
- `fraction-addition.png`
- `decimal-addition.png`

Do not reuse one thumbnail filename across unrelated video themes.

## Version Backup

Before creating or replacing a thumbnail, back up any existing file with the same base name.

Example:

```text
latest:  fraction-over-one.png
backup:  fraction-over-one-v1.png
backup:  fraction-over-one-v2.png
backup:  fraction-over-one-v3.png
```

Rules:

- The latest thumbnail always keeps the base filename, such as `fraction-over-one.png`.
- Older versions use the next available `-vN` suffix.
- Do not overwrite existing `-v1`, `-v2`, or later backups.
- CSV / JSON / Google Sheets should normally reference the latest base filename, not a versioned backup.

## Commands

Render the `1をこえる分数` thumbnail with automatic backup:

```powershell
npm.cmd run thumbnail:render:fraction-over-one
```

