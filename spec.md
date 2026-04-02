# NexusCRM

## Current State
- Leads page has a table of leads with search/filter, add/edit/delete modals, and a side panel showing linked documents.
- Contacts page has a table of contacts with search, add/edit/delete modals, and a side panel showing linked documents, calls, and follow-ups.
- No import/export functionality exists on either page.
- Both pages use in-memory state from `mockData`.

## Requested Changes (Diff)

### Add
- **Leads page**: "Import CSV/Excel" button that opens a file picker accepting `.csv` and `.xlsx`/`.xls` files. Parsed rows are added to the leads list. Provide a sample CSV download link so users know the expected column format.
- **Leads page**: "Export CSV" button that downloads all current (filtered) leads as a `.csv` file.
- **Contacts page**: Same import and export buttons for contacts.
- CSV columns for Leads: `name, phone, email, company, source, status, owner, notes`
- CSV columns for Contacts: `name, phone, email, whatsapp, company, address, tags, owner, notes`
- For Excel import (`.xlsx`/`.xls`): use the `xlsx` (SheetJS) npm package to parse sheets into rows. Since the package may not be installed, fall back to CSV-only parsing if needed and show a toast instructing user to use CSV.
- Show a toast with count of records imported on success. Show a toast with error message on parse failure.
- On export, filename should be `leads_export_<date>.csv` and `contacts_export_<date>.csv`.

### Modify
- Leads page header area: add Import and Export buttons next to the existing "Add Lead" button.
- Contacts page header area: add Import and Export buttons next to the existing "Add Contact" button.

### Remove
- Nothing removed.

## Implementation Plan
1. Install `xlsx` package (SheetJS) for Excel parsing support.
2. Create a `src/frontend/src/utils/csvUtils.ts` utility with:
   - `parseCSV(text: string): Record<string, string>[]` - parses CSV text to array of objects
   - `parseExcel(buffer: ArrayBuffer): Record<string, string>[]` - parses xlsx buffer using SheetJS
   - `leadsToCSV(leads: Lead[]): string` - serializes leads array to CSV string
   - `contactsToCSV(contacts: Contact[]): string` - serializes contacts array to CSV string
   - `downloadCSV(content: string, filename: string): void` - triggers browser file download
3. Add import/export buttons + hidden file input to `Leads.tsx`.
4. Add import/export buttons + hidden file input to `Contacts.tsx`.
5. Wire up handlers: on file select, read as text (CSV) or ArrayBuffer (Excel), parse, validate, and append to state.
