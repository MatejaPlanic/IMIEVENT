using DEMOapk.back;
using MongoDB.Driver;


var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLocalhost3000", policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});


builder.Services.AddSingleton<KosarkasiService>();

var app = builder.Build();
app.UseCors("AllowLocalhost3000");


app.MapGet("/", () => "API je online!");
app.UseHttpsRedirection();


app.UseAuthorization();

app.MapControllers();

app.Run();
