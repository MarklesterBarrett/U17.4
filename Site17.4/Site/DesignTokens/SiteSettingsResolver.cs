using Umbraco.Cms.Core.Models.PublishedContent;

namespace Site.DesignTokens;

public interface ISiteSettingsResolver
{
    IPublishedContent? GetSiteSettings(IPublishedContent? content);

    IPublishedContent? GetSiteIdentitySettings(IPublishedContent? content);

    IPublishedContent? GetHeaderSettings(IPublishedContent? content);

    IPublishedContent? GetFooterSettings(IPublishedContent? content);

    IPublishedContent? GetThemeSettings(IPublishedContent? content);
}

public sealed class SiteSettingsResolver : ISiteSettingsResolver
{
    public IPublishedContent? GetSiteSettings(IPublishedContent? content) => null;

    public IPublishedContent? GetSiteIdentitySettings(IPublishedContent? content) => null;

    public IPublishedContent? GetHeaderSettings(IPublishedContent? content) => null;

    public IPublishedContent? GetFooterSettings(IPublishedContent? content) => null;

    public IPublishedContent? GetThemeSettings(IPublishedContent? content) => null;
}
