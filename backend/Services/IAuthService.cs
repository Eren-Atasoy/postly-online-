using Postly.CoreAPI.DTOs;

namespace Postly.CoreAPI.Services

{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request);
        Task<AuthResponseDto> LoginAsync(LoginRequestDto request);
        string GenerateJwtToken(int userId, string email);
        Task<bool> ValidateTokenAsync(string token);
    }
}