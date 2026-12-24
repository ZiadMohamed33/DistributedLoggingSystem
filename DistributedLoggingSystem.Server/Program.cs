using DistributedLoggingSystem.Server.Data;
using DistributedLoggingSystem.Server.Implementations;
using DistributedLoggingSystem.Server.Interfaces;
using DistributedLoggingSystem.Server.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Login
builder.Services.Configure<LoginOptions>(builder.Configuration.GetSection("Login"));

var tokenService = new JwtTokenService(
    JwtTokenService.CreateSigningKey(builder.Configuration["Jwt:Key"], builder.Environment.IsDevelopment()));

builder.Services.AddSingleton(tokenService);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => options.TokenValidationParameters = tokenService.ValidationParameters);
builder.Services.AddAuthorization();

// Log storage
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

var storageBackend = builder.Configuration["StorageBackend"];

switch (storageBackend)
{
    case "Database":
        builder.Services.AddScoped<ILogStorageBackend, DatabaseLogStorageBackend>();
        break;
    case "File":
        // One instance for the whole app, because it controls access to the log files.
        builder.Services.AddSingleton<ILogStorageBackend, FileLogStorageBackend>();
        break;
    default:
        throw new InvalidOperationException(
            $"StorageBackend must be 'Database' or 'File', but it is '{storageBackend}'.");
}

var app = builder.Build();

app.UseDefaultFiles();
app.MapStaticAssets();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    if (storageBackend == "Database")
    {
        using var scope = app.Services.CreateScope();
        scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.Migrate();
    }
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();
