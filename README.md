# Government Website

A group project for a government website that handles government forms.

## Current Progress
- **Backend (In Progress):** Added initial ASP.NET Core Web API code for form submissions and reference code lookups using an in-memory service while the database and frontend are still being built.
- **Frontend (Implemented):** Citizen portal and staff console built from the Stitch "e-Barangay" design (see *Front End* below).
- **Database (In Progress)**

### In Database
Currently, the website has no front-end(UI), therefore the database handling is splitted into two access:
1. Client
2. Administrative

For the Client Side, the website could do these four functionalities: 
- Accept a submission of a request
- Track a request
- Update a request
- Delete a request

While for the Administrative Side:
- There is still no functionalities here as it is currently in progress.

**Known Issue (cause found):**
  - The old placeholder form sent `contactNumber: ""` when the field was left blank, and the API's `[Phone]` validation rejects an empty string with HTTP 400, so nothing was saved. The new forms omit the field when it is empty. (If you add other clients, send `null`/omit instead of `""`.)

---

## Front End

Pages (Razor views + vanilla JS, styled with Tailwind CSS compiled from the Stitch design tokens):

| Route | Purpose |
|---|---|
| `/` | Dashboard: request tracker, Digital ID, service catalog |
| `/apply/{slug}` | Application form for each service (clearance, indigency, residency, business permit + renewal, blotter, complaint, special permit, pet registration, digital ID) |
| `/track`, `/track/{code}` | Look up a request by reference code; edit details or withdraw it |
| `/digital-id`, `/verify/{code}` | Resident ID card with QR code, and the public verification page the QR opens |
| `/Admin` | Staff console: filter, review, set status + notes, delete |

How it is organised:
- `Models/ServiceCatalog.cs` is the single source of truth for every service (card text, fee, form fields). Add a service by adding an entry; the dashboard, form, tracker and staff console pick it up. **Fees, turnaround times and requirements are sample values; replace them with your barangay's Citizen's Charter.**
- `appsettings.json` -> `"Barangay"` holds the barangay name, address, hotline and office hours shown on every page.
- `wwwroot/js/site.js` (shared helpers), `forms.js` (catalog-driven form renderer), plus one script per page.
- No login exists yet, so a device remembers its own submitted reference codes (and an optional resident profile) in the browser's localStorage. Residents on another device use the reference code on `/track`.

### Changing styles
The compiled stylesheet `wwwroot/css/site.css` is committed, so `dotnet run` needs no Node. To change the design, edit `Styles/site.src.css` / `tailwind.config.js` (or any class in a view) and rebuild:
```bash
cd GovernmentWebsite
npm install      # first time only
npm run build:css   # or: npm run watch:css
```
The primary button / focus colour is the `brand` colour in `tailwind.config.js`.

---

## How to Run

### Prerequisites
* [.NET SDK 10.0](https://dotnet.microsoft.com/download) (or .NET SDK 9.0.200+)
* Any modern web browser (Edge, Chrome, Firefox, etc.)

---

### Option 1: Running via Terminal / Command Prompt (Recommended)

1. Open **Terminal**, **PowerShell**, or **Command Prompt** in the project root folder.
2. Navigate into the web project directory:
   ```bash
   cd [the location of the GovernmentWebsite folder]
   ```
3. Run the application:
   ```bash
   dotnet run
   ```
4. Once the terminal displays `Now listening on: http://localhost:5137`, open your browser and visit:
   * **Citizen Portal (Client):** [http://localhost:5137](http://localhost:5137)
   * **Staff & Admin Dashboard:** [http://localhost:5137/Admin](http://localhost:5137/Admin)

> 💡 *To stop the application at any time, press `Ctrl + C` in the terminal.*

---

### Option 2: Running via Visual Studio 2022

1. Open **`GovernmentWebsite.sln`** (or `GovernmentWebsite.slnx`) in Visual Studio.
2. Select the **`http`** or **`https`** profile from the run dropdown at the top toolbar.
3. Press **`Ctrl + F5`** (Start Without Debugging) or **`F5`** (Start With Debugging).
4. Visual Studio will build the project and automatically open your default browser.

---

### 💾 Database Setup
* The project uses **SQLite** (`GovernmentWebsite.db`), which runs locally without requiring an external database server (no SQL Server setup needed).
* All tables and migrations are pre-configured and ready to use.
