# dmdelete (TİER DELETE)

A lightweight **Node.js** and **Python** CLI utility to scan and bulk-delete your own messages in a Discord Direct Message (DM) conversation, with automatic rate-limit handling and confirmation prompts.

> [!WARNING]
> **Disclaimer — Educational & Personal Cleanup Use Only**
> Automating a Discord user account ("self-botting") violates [Discord's Terms of Service](https://discord.com/terms) and may result in account restrictions or termination. This repository is provided strictly for educational purposes and personal data cleanup. **Use at your own risk** — the author assumes no responsibility or liability for any consequences resulting from its use.

---

## Preview

<div align="center">
  <img src="./assets/cli-preview.svg" alt="TİER DELETE CLI Preview" width="90%" />
</div>

---

## Features

- **Two Implementations Included** — Zero-dependency Node.js (`tier_delete.js`) and Python (`tier_delete.py`).
- **Automatic Rate-Limit Handling** — Detects HTTP `429` responses and respects Discord's `retry_after` window automatically.
- **Safe Confirmation Step** — Scans and counts your messages first, then asks for explicit confirmation before deleting anything.
- **Only Deletes Your Own Messages** — Filters strictly by your authenticated account ID.
- **Windows Quick Launcher** — Includes `TiER_DELETE.bat` for one-click launch on Windows.

---

## Usage

### Option 1 — Node.js (Recommended, Zero Dependencies)

Requires **Node.js 18+**.

```bash
node tier_delete.js
```

Or on Windows, simply double-click `TiER_DELETE.bat`.

### Option 2 — Python

Requires **Python 3.8+** and `requests`.

```bash
pip install -r requirements.txt
python tier_delete.py
```

---

## Project Structure

```text
dmdelete/
├── tier_delete.js      # Zero-dependency Node.js CLI
├── tier_delete.py      # Python CLI (uses requests)
├── TiER_DELETE.bat     # Windows quick launcher (runs tier_delete.js)
├── package.json        # Node.js package metadata
├── requirements.txt    # Python dependencies
└── .gitignore
```

---

<div align="center">
  <sub>Built by <a href="https://github.com/jalixreal">Jalix</a> · <strong>Opifex Technologies</strong></sub>
</div>
