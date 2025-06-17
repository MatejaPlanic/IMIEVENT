using DEMOapk.back;
using MongoDB.Driver;


var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();


builder.Services.AddSingleton<KosarkasiService>();

var app = builder.Build();


app.MapGet("/", () => "API je online!");
app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
