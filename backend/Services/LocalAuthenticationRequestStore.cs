using System.Collections.Concurrent;
using Tweetinvi.Models;

namespace Postly.CoreAPI.Services
{
    public class LocalAuthenticationRequestStore : IAuthenticationRequestStore
    {
        private readonly ConcurrentDictionary<string, IAuthenticationRequest> _authenticationRequests = new();
        private readonly ConcurrentDictionary<string, string> _tokenToRequestIdMapping = new();

        public async Task AddAuthenticationTokenAsync(string requestId, IAuthenticationRequest authenticationRequest)
        {
            _authenticationRequests.TryAdd(requestId, authenticationRequest);

            // Also store mapping from oauth token to request ID for callback lookup
            if (!string.IsNullOrEmpty(authenticationRequest.AuthorizationKey))
            {
                _tokenToRequestIdMapping.TryAdd(authenticationRequest.AuthorizationKey, requestId);
            }

            await Task.CompletedTask;
        }

        public async Task<IAuthenticationRequest?> GetAuthenticationTokenAsync(string tokenOrRequestId)
        {
            // First try as request ID
            if (_authenticationRequests.TryGetValue(tokenOrRequestId, out var authRequest))
            {
                return await Task.FromResult(authRequest);
            }

            // Try as oauth token
            if (_tokenToRequestIdMapping.TryGetValue(tokenOrRequestId, out var requestId))
            {
                _authenticationRequests.TryGetValue(requestId, out authRequest);
                return await Task.FromResult(authRequest);
            }

            return await Task.FromResult<IAuthenticationRequest?>(null);
        }

        public async Task RemoveAuthenticationTokenAsync(string tokenOrRequestId)
        {
            // Remove by request ID
            if (_authenticationRequests.TryRemove(tokenOrRequestId, out var authRequest))
            {
                // Also remove token mapping
                if (!string.IsNullOrEmpty(authRequest.AuthorizationKey))
                {
                    _tokenToRequestIdMapping.TryRemove(authRequest.AuthorizationKey, out _);
                }
            }
            else if (_tokenToRequestIdMapping.TryGetValue(tokenOrRequestId, out var requestId))
            {
                // Remove by oauth token
                _authenticationRequests.TryRemove(requestId, out authRequest);
                _tokenToRequestIdMapping.TryRemove(tokenOrRequestId, out _);
            }

            await Task.CompletedTask;
        }

        public string AppendAuthenticationRequestIdToCallbackUrl(string callbackUrl, string requestId)
        {
            var separator = callbackUrl.Contains("?") ? "&" : "?";
            return $"{callbackUrl}{separator}request_id={requestId}";
        }
    }
}