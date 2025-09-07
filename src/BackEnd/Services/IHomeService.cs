using System.Threading;
using System.Threading.Tasks;
using BackEnd.DTO;

namespace BackEnd.Services
{
    public interface IHomeService
    {
        Task<HomeSectionsDto> BuildSectionsAsync(string? userId, CancellationToken ct = default);
    }
}
