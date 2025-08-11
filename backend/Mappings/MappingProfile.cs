using AutoMapper;

using Postly.CoreAPI.DTOs;
using Postly.CoreAPI.Models.Entities;
using System.Text.Json;

namespace Postly.CoreAPI.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // User mappings
            CreateMap<User, UserDto>()
                .ForMember(dest => dest.SubscriptionPlan, opt => opt.MapFrom(src => src.SubscriptionPlan.ToString()));

            // Tweet mappings
            CreateMap<ScheduledTweet, ScheduledTweetDto>()
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()))
                .ForMember(dest => dest.MediaUrls, opt => opt.MapFrom(src => DeserializeMediaUrls(src.MediaUrls)));

            CreateMap<ScheduleTweetRequestDto, ScheduledTweet>()
                .ForMember(dest => dest.MediaUrls, opt => opt.MapFrom(src => SerializeMediaUrls(src.MediaUrls)));
        }

        // Static methods for JSON operations
        private static List<string> DeserializeMediaUrls(string? mediaUrls)
        {
            if (string.IsNullOrEmpty(mediaUrls))
            {
                return new List<string>();
            }

            try
            {
                return JsonSerializer.Deserialize<List<string>>(mediaUrls) ?? new List<string>();
            }
            catch
            {
                return new List<string>();
            }
        }

        private static string? SerializeMediaUrls(List<string>? mediaUrls)
        {
            if (mediaUrls == null || !mediaUrls.Any())
            {
                return null;
            }

            try
            {
                return JsonSerializer.Serialize(mediaUrls);
            }
            catch
            {
                return null;
            }
        }
    }
}