namespace GovernmentWebsite.Models;

/// <summary>One input on a service's application form. Stored in the submission's <c>Fields</c> dictionary under <see cref="Name"/>.</summary>
/// <param name="Type">text | textarea | select | date | time | number | tel</param>
/// <param name="Bound">date: "past" (not after today) or "future" (not before today); number: "year".</param>
public sealed record ServiceField(
    string Name,
    string Label,
    string Type = "text",
    bool Required = true,
    string? Placeholder = null,
    string? Hint = null,
    IReadOnlyList<string>? Options = null,
    bool Half = false,
    int MaxLength = 200,
    string? Bound = null);

public sealed record ServiceSection(string Title, string? Description, IReadOnlyList<ServiceField> Fields);

/// <summary>
/// Everything the front end needs to know about one barangay service.
/// <see cref="FormType"/> is the value saved in <c>FormSubmission.FormType</c> (max 60 chars) and is what
/// the Track page and Staff console use to look the service up again.
/// </summary>
public sealed record ServiceDefinition(
    string Slug,
    string FormType,
    string Title,
    string Category,
    string Icon,
    string Tone,
    string Summary,
    string Fee,
    string FeeTone,
    string Turnaround,
    string Requirements,
    string ApplyLabel,
    string Intro,
    string? Notice,
    bool IsUrgent,
    string? SummaryField,
    IReadOnlyList<ServiceSection> Sections);

/// <summary>
/// The list of services offered by the portal.
///
/// SAMPLE CONTENT: fees, turnaround times and requirements are placeholders (taken from the Stitch design where it
/// gave one). Replace them with your barangay's actual Citizen's Charter. Adding a service = adding an entry below;
/// the dashboard card, the application form, the tracker labels and the staff console all pick it up automatically.
/// </summary>
public static class ServiceCatalog
{
    public static readonly string[] Categories = ["Clearances", "Business", "Legal & Disputes", "Community"];

    public static ServiceDefinition? FindBySlug(string? slug) =>
        All.FirstOrDefault(s => string.Equals(s.Slug, slug, StringComparison.OrdinalIgnoreCase));

    // ---------------------------------------------------------------- shared option lists
    private static readonly string[] CivilStatus = ["Single", "Married", "Widowed", "Separated"];
    private static readonly string[] Sex = ["Male", "Female"];
    private static readonly string[] IdTypes =
    [
        "PhilSys National ID", "Driver's License", "Passport", "UMID / SSS ID", "Voter's ID",
        "Postal ID", "Senior Citizen / PWD ID", "School or company ID", "Other government-issued ID"
    ];

    // ---------------------------------------------------------------- field helpers
    private static ServiceField Text(string name, string label, bool required = true, bool half = false,
        string? placeholder = null, string? hint = null, int max = 150) =>
        new(name, label, "text", required, placeholder, hint, null, half, max);

    private static ServiceField Area(string name, string label, bool required = true,
        string? placeholder = null, string? hint = null, int max = 2000) =>
        new(name, label, "textarea", required, placeholder, hint, null, false, max);

    private static ServiceField Select(string name, string label, string[] options, bool required = true,
        bool half = false, string? hint = null) =>
        new(name, label, "select", required, null, hint, options, half);

    private static ServiceField Date(string name, string label, string bound, bool required = true,
        bool half = false, string? hint = null) =>
        new(name, label, "date", required, null, hint, null, half, 20, bound);

    private static ServiceField Time(string name, string label, bool required = true, bool half = false) =>
        new(name, label, "time", required, null, null, null, half, 10);

    private static ServiceField Number(string name, string label, bool required = true, bool half = false,
        string? bound = null, string? hint = null) =>
        new(name, label, "number", required, null, hint, null, half, 6, bound);

    private static ServiceField Phone(string name, string label, bool required = true, bool half = false) =>
        new(name, label, "tel", required, "09XX XXX XXXX", null, null, half, 20);

    // ---------------------------------------------------------------- the catalog
    public static readonly IReadOnlyList<ServiceDefinition> All =
    [
        // ============================== CLEARANCES ==============================
        new(
            Slug: "barangay-clearance",
            FormType: "BarangayClearance",
            Title: "Barangay Clearance",
            Category: "Clearances",
            Icon: "verified",
            Tone: "slate",
            Summary: "Official certification for local employment, postal ID, firearms license, and bank account opening.",
            Fee: "₱50 Standard", FeeTone: "slate",
            Turnaround: "1 working day",
            Requirements: "1 valid ID, proof of address",
            ApplyLabel: "Apply for Clearance",
            Intro: "Request a Barangay Clearance. Bring your valid ID and proof of address when you claim the document.",
            Notice: null, IsUrgent: false, SummaryField: "purpose",
            Sections:
            [
                new("Clearance details", null,
                [
                    Select("purpose", "Purpose of clearance",
                    [
                        "Local employment", "Government exam / Civil service", "Postal ID / Passport",
                        "Educational / Scholarship", "Medical assistance", "Bank / Financial transaction", "Other legal purpose"
                    ]),
                    Text("purposeDetails", "Company, agency or other details", required: false,
                        hint: "Optional. Name the employer or office, or explain \"Other\"."),
                ]),
                new("Personal information", null,
                [
                    Date("birthDate", "Date of birth", "past", half: true),
                    Select("civilStatus", "Civil status", CivilStatus, half: true),
                    Number("residencyYears", "Years living in this barangay", half: true),
                    Select("validIdType", "Valid ID you will present", IdTypes, half: true),
                    Text("validIdNumber", "ID number", required: false, half: true,
                        hint: "Optional. You will show the original ID when claiming."),
                ]),
            ]),

        new(
            Slug: "certificate-of-indigency",
            FormType: "CertificateOfIndigency",
            Title: "Certificate of Indigency",
            Category: "Clearances",
            Icon: "volunteer_activism",
            Tone: "emerald",
            Summary: "For DSWD educational assistance, hospital medical subsidy, PAO legal support, and burial assistance.",
            Fee: "100% Free", FeeTone: "emerald",
            Turnaround: "Same-day issuance",
            Requirements: "Proof of need or hospital billing",
            ApplyLabel: "Request Indigency Certificate",
            Intro: "Request a Certificate of Indigency to support an assistance or scholarship application.",
            Notice: "Please bring proof of need (for example a hospital billing statement or school assessment) when you claim the certificate.",
            IsUrgent: false, SummaryField: "purpose",
            Sections:
            [
                new("Request details", null,
                [
                    Select("purpose", "Purpose",
                    [
                        "Educational assistance", "Medical / hospital assistance", "Legal assistance (PAO)",
                        "Burial assistance", "Livelihood / social welfare program", "Other"
                    ]),
                    Text("submittedTo", "Agency or office where you will submit it",
                        placeholder: "e.g. DSWD, PhilHealth, school scholarship office"),
                ]),
                new("Household", null,
                [
                    Number("householdSize", "Number of household members", half: true),
                    Select("monthlyIncomeRange", "Total monthly household income",
                        ["Below ₱5,000", "₱5,000 – ₱9,999", "₱10,000 – ₱14,999", "₱15,000 and above"], half: true),
                    Text("supportingDocument", "Supporting document you will present", required: false,
                        hint: "Optional. e.g. hospital billing, school assessment form."),
                ]),
            ]),

        new(
            Slug: "certificate-of-residency",
            FormType: "CertificateOfResidency",
            Title: "Certificate of Residency",
            Category: "Clearances",
            Icon: "home_pin",
            Tone: "sky",
            Summary: "Proof that you live in the barangay, for school enrollment, employment, and government or utility applications.",
            Fee: "₱50 Standard", FeeTone: "slate",
            Turnaround: "1 working day",
            Requirements: "1 valid ID, proof of address",
            ApplyLabel: "Request Residency Certificate",
            Intro: "Request a Certificate of Residency. Bring a valid ID and proof of address when you claim it.",
            Notice: null, IsUrgent: false, SummaryField: "purpose",
            Sections:
            [
                new("Residency details", null,
                [
                    Select("purpose", "Purpose",
                    [
                        "Employment", "School enrollment", "Bank / Financial transaction",
                        "Government transaction (passport, license, etc.)", "Utility / service application", "Other"
                    ]),
                    Number("residentSince", "Resident of this barangay since (year)", half: true, bound: "year"),
                    Select("residenceStatus", "Residence status",
                        ["Owner", "Renting", "Living with relatives", "Caretaker / boarder"], half: true),
                ]),
            ]),

        // ============================== BUSINESS ==============================
        new(
            Slug: "business-permit",
            FormType: "BusinessPermit",
            Title: "Business Permit Application",
            Category: "Business",
            Icon: "storefront",
            Tone: "slate",
            Summary: "Mandatory barangay business endorsement for sari-sari stores, retail stalls, clinics, and eateries.",
            Fee: "₱200 – ₱500", FeeTone: "slate",
            Turnaround: "2 working days",
            Requirements: "DTI/SEC registration, lease agreement",
            ApplyLabel: "Apply for Business Permit",
            Intro: "Apply for a new Barangay Business Permit for a business operating within the barangay.",
            Notice: "Bring your DTI/SEC registration and a lease agreement or proof of ownership of the premises when you claim the permit.",
            IsUrgent: false, SummaryField: "businessName",
            Sections:
            [
                new("Business information", null,
                [
                    Text("businessName", "Business name"),
                    Select("businessNature", "Nature of business",
                    [
                        "Sari-sari store", "Retail / vending stall", "Food / eatery", "Clinic / health services",
                        "Personal services (salon, laundry, etc.)", "Repair / workshop", "Online / home-based business", "Other"
                    ]),
                    Select("ownershipType", "Type of ownership",
                        ["Sole proprietorship", "Partnership", "Corporation / cooperative"], half: true),
                    Text("dtiSecRegNo", "DTI / SEC registration no.", half: true),
                ]),
                new("Location and size", null,
                [
                    Text("businessAddress", "Business address"),
                    Select("premisesStatus", "Premises", ["Owned", "Leased", "Rent-free (with owner's consent)"], half: true),
                    Number("numberOfEmployees", "Number of employees", half: true),
                    Number("floorAreaSqm", "Floor area (sq. m.)", required: false, half: true),
                ]),
            ]),

        new(
            Slug: "business-permit-renewal",
            FormType: "BusinessPermitRenewal",
            Title: "Business Permit Renewal",
            Category: "Business",
            Icon: "autorenew",
            Tone: "slate",
            Summary: "Renew your existing Barangay Business Permit for the new year and report any changes to your business.",
            Fee: "₱200 – ₱500", FeeTone: "slate",
            Turnaround: "2 working days",
            Requirements: "Previous permit, DTI/SEC registration",
            ApplyLabel: "Renew Business Permit",
            Intro: "Renew an existing Barangay Business Permit. Have your previous permit number ready.",
            Notice: "Bring your previous permit and current DTI/SEC registration when you claim the renewed permit.",
            IsUrgent: false, SummaryField: "businessName",
            Sections:
            [
                new("Previous permit", null,
                [
                    Text("previousPermitNo", "Previous permit no.", half: true),
                    Number("renewalYear", "Renewal for year", half: true, bound: "year"),
                    Text("businessName", "Business name"),
                    Text("businessAddress", "Business address"),
                ]),
                new("Changes since last renewal", null,
                [
                    Select("changes", "Has anything changed?",
                        ["No changes", "Change of address", "Change of business name / owner", "Change of nature of business"]),
                    Area("notes", "Additional notes", required: false, max: 500),
                ]),
            ]),

        // ============================== LEGAL & DISPUTES ==============================
        new(
            Slug: "blotter",
            FormType: "Blotter",
            Title: "Blotter & Mediation Filing",
            Category: "Legal & Disputes",
            Icon: "gavel",
            Tone: "rose",
            Summary: "File an incident report or neighborhood dispute for the barangay blotter, or request Lupon Tagapamayapa mediation.",
            Fee: "Free to file", FeeTone: "rose",
            Turnaround: "Handled by the Lupon Tagapamayapa",
            Requirements: "Details of the incident",
            ApplyLabel: "File Incident Report",
            Intro: "Record an incident, complaint or community dispute in the barangay blotter.",
            Notice: "If someone is in immediate danger or a crime is happening now, call 911 (national emergency hotline) or the barangay hotline instead. Do not wait for an online reply.",
            IsUrgent: true, SummaryField: "incidentType",
            Sections:
            [
                new("The incident", null,
                [
                    Select("incidentType", "Type of incident",
                    [
                        "Theft / robbery", "Physical injury", "Threats / harassment", "Noise / disturbance",
                        "Property damage", "Domestic dispute", "Missing person", "Community or neighbor dispute", "Other"
                    ]),
                    Date("incidentDate", "Date of incident", "past", half: true),
                    Time("incidentTime", "Approximate time", required: false, half: true),
                    Text("incidentLocation", "Where did it happen?", placeholder: "Street, purok or landmark"),
                ]),
                new("Persons involved", null,
                [
                    Text("respondentName", "Person(s) complained of or involved", required: false, hint: "Optional. Name them if known."),
                    Text("respondentAddress", "Their address or whereabouts", required: false),
                    Area("witnesses", "Witnesses", required: false, hint: "Optional. Names and contact details, if any.", max: 500),
                ]),
                new("What happened", null,
                [
                    Area("narrative", "Describe what happened", placeholder: "Include who, what, when, where, and how."),
                    Select("desiredAction", "What would you like the barangay to do?",
                    [
                        "Record the incident only (for reference)",
                        "Mediation by the Lupon Tagapamayapa",
                        "Assistance from barangay officials or tanod"
                    ]),
                ]),
            ]),

        new(
            Slug: "complaint",
            FormType: "Complaint",
            Title: "File a Complaint",
            Category: "Legal & Disputes",
            Icon: "campaign",
            Tone: "amber",
            Summary: "Raise a grievance or community concern, from broken streetlights and garbage to the conduct of barangay services.",
            Fee: "Free to file", FeeTone: "emerald",
            Turnaround: "Reviewed by barangay staff",
            Requirements: "Details of your concern",
            ApplyLabel: "File a Complaint",
            Intro: "Tell the barangay about a grievance or issue in your community so it can be reviewed and acted on.",
            Notice: "For crimes or incidents between people, use Blotter & Mediation Filing instead.",
            IsUrgent: false, SummaryField: "subject",
            Sections:
            [
                new("Complaint details", null,
                [
                    Select("complaintCategory", "Category",
                    [
                        "Public services / infrastructure", "Sanitation and waste", "Noise or nuisance",
                        "Neighbor concern", "Peace and order", "Conduct of barangay staff or officials", "Other"
                    ]),
                    Text("subject", "Subject", placeholder: "A short title for your concern"),
                    Text("location", "Location", required: false, half: true, placeholder: "Street, purok or landmark"),
                    Date("dateNoticed", "Date you noticed it", "past", required: false, half: true),
                ]),
                new("Details", null,
                [
                    Area("details", "Describe your concern"),
                    Area("desiredResolution", "What outcome would you like?", required: false, max: 1000),
                ]),
            ]),

        // ============================== COMMUNITY ==============================
        new(
            Slug: "special-permit",
            FormType: "SpecialPermit",
            Title: "Special Event Permit",
            Category: "Community",
            Icon: "celebration",
            Tone: "amber",
            Summary: "Get barangay approval for fiestas, celebrations, tournaments, fundraisers and other special activities.",
            Fee: "Assessed on review", FeeTone: "amber",
            Turnaround: "2–3 working days",
            Requirements: "Event details, organizer's valid ID",
            ApplyLabel: "Apply for Special Permit",
            Intro: "Apply for a permit to hold a special event or activity in the barangay. File at least a few days before the activity.",
            Notice: null, IsUrgent: false, SummaryField: "activityName",
            Sections:
            [
                new("The activity", null,
                [
                    Select("activityType", "Type of activity",
                    [
                        "Birthday / family celebration", "Wedding / reception", "Fiesta / community event",
                        "Sports tournament / fun run", "Fundraising / benefit event", "Funeral wake (street use)", "Other"
                    ]),
                    Text("activityName", "Name of event or activity"),
                    Area("description", "Brief description", max: 500),
                ]),
                new("Schedule and venue", null,
                [
                    Date("eventDate", "Date of activity", "future", half: true),
                    Number("expectedAttendees", "Expected attendees", half: true),
                    Time("startTime", "Start time", half: true),
                    Time("endTime", "End time", half: true),
                    Text("venue", "Venue / street", placeholder: "Where will it be held?"),
                    Select("roadClosure", "Road closure needed?",
                        ["No", "Yes – partial street closure", "Yes – full street closure"], half: true),
                    Select("soundSystem", "Sound system or live music?", ["No", "Yes"], half: true),
                ]),
            ]),

        new(
            Slug: "pet-registration",
            FormType: "PetRegistration",
            Title: "Pet Registration & Vaccination",
            Category: "Community",
            Icon: "pets",
            Tone: "slate",
            Summary: "Register household dogs and cats, keep their vaccination records, and get a pet identification tag.",
            Fee: "Free collar tag", FeeTone: "emerald",
            Turnaround: "Claim your tag at the Barangay Hall",
            Requirements: "Pet details, vaccination record",
            ApplyLabel: "Register a Pet",
            Intro: "Register your pet in the barangay records and update its vaccination status.",
            Notice: "After approval, claim your pet's identification tag at the Barangay Hall. Bring your pet's vaccination card if you have one.",
            IsUrgent: false, SummaryField: "petName",
            Sections:
            [
                new("Pet information", null,
                [
                    Text("petName", "Pet's name", half: true),
                    Select("species", "Species", ["Dog", "Cat", "Other"], half: true),
                    Text("breed", "Breed", required: false, half: true, placeholder: "e.g. Aspin, Puspin, Shih Tzu"),
                    Select("petSex", "Sex", Sex, half: true),
                    Text("petColor", "Color / markings", half: true),
                    Text("petAge", "Age", half: true, placeholder: "e.g. 2 years"),
                ]),
                new("Registration and vaccination", null,
                [
                    Select("registrationType", "Request type",
                        ["New registration", "Renewal of registration", "Vaccination update only"]),
                    Select("vaccinationStatus", "Anti-rabies vaccination",
                        ["Vaccinated (up to date)", "Not yet vaccinated", "Not sure"], half: true),
                    Date("lastVaccinationDate", "Date of last vaccination", "past", required: false, half: true),
                ]),
            ]),

        new(
            Slug: "digital-id",
            FormType: "DigitalId",
            Title: "Barangay Digital ID",
            Category: "Community",
            Icon: "badge",
            Tone: "sky",
            Summary: "A digital resident ID with a QR code that barangay staff and offices can scan to verify who you are.",
            Fee: "Free", FeeTone: "emerald",
            Turnaround: "3 working days",
            Requirements: "1 valid ID, photo taken on claim",
            ApplyLabel: "Apply for Digital ID",
            Intro: "Apply for your Barangay Digital ID. Once approved, it appears on your dashboard with a verification QR code.",
            Notice: "Your photo and signature are captured at the Barangay Hall when you claim your ID. Bring a valid ID.",
            IsUrgent: false, SummaryField: null,
            Sections:
            [
                new("Personal information", null,
                [
                    Date("birthDate", "Date of birth", "past", half: true),
                    Select("sex", "Sex", Sex, half: true),
                    Select("civilStatus", "Civil status", CivilStatus, half: true),
                    Text("birthPlace", "Place of birth", half: true),
                    Select("bloodType", "Blood type", ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"], required: false, half: true),
                ]),
                new("Emergency contact", "Who should the barangay contact in case of emergency?",
                [
                    Text("emergencyName", "Full name", half: true),
                    Text("emergencyRelationship", "Relationship", half: true),
                    Phone("emergencyNumber", "Contact number", half: true),
                ]),
            ]),
    ];
}
