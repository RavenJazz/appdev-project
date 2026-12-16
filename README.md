# Government Website (e-Barangay Portal)

A group project: an ASP.NET Core MVC web app where residents request, submit and track barangay documents and services online, and barangay staff review them.

**Services covered:** Barangay Clearance, Certificate of Indigency, Certificate of Residency, Business Permit (application and renewal), Blotter / incident reports, Complaints, Special Event Permits, Pet Registration, and the Barangay Digital ID.

## Current Progress

| Area | Status |
|---|---|
| **Backend (REST API)** | Implemented. Submit, track, update, delete, list and change status of requests. Uses the database-backed service. |
| **Database** | Implemented. SQLite with Entity Framework Core migrations. |
| **Front end** | Implemented. Citizen portal and staff console built from the Stitch "e-Barangay" design (see *Front End* below). |
| **Authentication / login** | Not yet implemented. See *Known Limitations*. |

### Features

**Citizen side**
- Browse the service catalog and apply for any service through a form
- Receive a reference code on submission and track the request's status
- Edit details while a request is pending, or withdraw it
- Apply for a Barangay Digital ID and view it with a QR code
- Verify a Digital ID through its public verification page

**Staff side (`/Admin`)**
- View all submissions with status counts, search and filters
- Review submitted details, change the status, and leave a note for the resident
- Delete a record

### Known Issue (resolved)
The original placeholder form sent `contactNumber: ""` when the field was left blank, and the API's `[Phone]` validation rejects an empty string with HTTP 400, so nothing was saved. The new forms omit the field when it is empty. (If you add other clients, send `null` or omit the field instead of `""`.)

### Known Limitations
- **No authentication.** `/Admin` and the list/update/delete API endpoints are open to anyone who can reach the site. Add login and role checks before any real deployment.
- **No notifications.** Residents see updates only by tracking their reference code.
- **No file or photo upload.** The Digital ID shows the resident's initials, and the photo is meant to be captured at the Barangay Hall.
- **Sample content.** Fees, turnaround times, requirements, the privacy notice and the dashboard announcement are placeholders. Replace them with your barangay's actual details.

---

## API Endpoints

Base route: `api/forms/submissions`

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/api/forms/submissions` | Submit a request (returns a reference code) |
| `GET` | `/api/forms/submissions/{referenceCode}` | Look up one request |
| `PUT` | `/api/forms/submissions/{referenceCode}` | Update the applicant's details |
| `DELETE` | `/api/forms/submissions/{referenceCode}` | Delete / withdraw a request |
| `GET` | `/api/forms/submissions` | List all requests (staff) |
| `PATCH` | `/api/forms/submissions/{referenceCode}/status` | Set status and review notes (staff) |

---

## Project Structure

```
GovernmentWebsite/
├── Controllers/    Page controllers (Home, Services, Requests, DigitalId, Admin) and the
│                   FormSubmissionsController API
├── Views/          Razor pages (.cshtml); Shared/ holds the layout and reusable parts
├── Models/         FormSubmission (database entity), ServiceCatalog (service definitions),
│                   BarangayOptions, ServiceTheme, ErrorViewModel
├── Contracts/      Request and response records for the API
├── Services/       IFormSubmissionService with DbFormSubmissionService and InMemoryFormSubmissionService
├── Data/           ApplicationDbContext (Entity Framework Core)
├── Migrations/     Database schema history
├── wwwroot/        JavaScript, compiled CSS and libraries
├── Styles/         Tailwind CSS source
├── Program.cs      App startup and service registration
├── appsettings.json
└── GovernmentWebsite.db   SQLite database file
```

**How a submission flows:** the browser posts JSON to `FormSubmissionsController`, which calls `IFormSubmissionService`. `Program.cs` registers `DbFormSubmissionService` as the implementation, and it saves a `FormSubmission` through `ApplicationDbContext` into `GovernmentWebsite.db`. `InMemoryFormSubmissionService` is an alternative implementation that keeps data in memory only; switch to it by changing the registration line in `Program.cs`.

---

## Front End

Pages (Razor views + vanilla JavaScript, styled with Tailwind CSS compiled from the Stitch design tokens):

| Route | Purpose |
|---|---|
| `/` | Dashboard: request tracker, Digital ID, service catalog |
| `/apply/{slug}` | Application form for each service |
| `/track`, `/track/{code}` | Look up a request by reference code; edit details or withdraw it |
| `/digital-id`, `/verify/{code}` | Resident ID card with QR code, and the public verification page the QR opens |
| `/Admin` | Staff console: filter, review, set status and notes, delete |

How it is organised:
- `Models/ServiceCatalog.cs` is the single source of truth for every service (card text, fee, form fields). Add a service by adding an entry; the dashboard, form, tracker and staff console pick it up.
- `appsettings.json` -> `"Barangay"` holds the barangay name, address, hotline and office hours shown on every page.
- `wwwroot/js/site.js` (shared helpers), `forms.js` (catalog-driven form renderer), plus one script per page.
- With no login yet, a device remembers its own submitted reference codes (and an optional resident profile) in the browser's localStorage. Residents on another device use the reference code on `/track`.

### Changing styles
The compiled stylesheet `wwwroot/css/site.css` is committed, so `dotnet run` needs no Node. To change the design, edit `Styles/site.src.css` or `tailwind.config.js` (or any class in a view) and rebuild:
```bash
cd GovernmentWebsite
npm install         # first time only
npm run build:css   # or: npm run watch:css
```
The primary button and focus colour is the `brand` colour in `tailwind.config.js`.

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
* All tables and migrations are pre-configured and ready to use. The connection string is `DefaultConnection` in `appsettings.json`.
* To apply schema changes after editing the model, use `dotnet ef migrations add <Name>` followed by `dotnet ef database update`.
