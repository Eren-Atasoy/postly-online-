using Tweetinvi.Models;

namespace Postly.CoreAPI.Services
{
    public interface IAuthenticationRequestStore
    {
        Task AddAuthenticationTokenAsync(string requestId, IAuthenticationRequest authenticationRequest);
        Task<IAuthenticationRequest?> GetAuthenticationTokenAsync(string requestId);
        Task RemoveAuthenticationTokenAsync(string requestId);
        string AppendAuthenticationRequestIdToCallbackUrl(string callbackUrl, string requestId);
    }
}