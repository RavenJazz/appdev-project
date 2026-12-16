using GovernmentWebsite.Data;
using GovernmentWebsite.Models;
using GovernmentWebsite.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Register controllers and Razor views
builder.Services.AddControllersWithViews();

// Register Entity Framework Core with SQLite
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

// Barangay name / hotline / address shown in the header, footer and Digital ID (see "Barangay" in appsettings.json)
builder.Services.Configure<BarangayOptions>(builder.Configuration.GetSection(BarangayOptions.SectionName));

// Use the database-backed service instead of in-memory
builder.Services.AddScoped<IFormSubmissionService, DbFormSubmissionService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendDev", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

// Friendly 404 / error page for browser requests (JSON API responses that already have a body are left alone)
app.UseStatusCodePagesWithReExecute("/Home/Status", "?code={0}");

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseCors("FrontendDev");
app.UseAuthorization();

// Map MVC Controller views (Home/Index, etc.)
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

// Map REST API controllers
app.MapControllers();

app.Run();
