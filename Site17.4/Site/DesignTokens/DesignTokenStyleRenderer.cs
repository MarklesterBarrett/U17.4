using Umbraco.Cms.Core.Models.PublishedContent;

namespace Site.DesignTokens;

public interface IDesignTokenStyleRenderer
{
    DesignTokenStyleOverrides GetElementStyleOverrides(IPublishedContent? settingsContent);
}

public sealed record DesignTokenStyleOverrides(string InlineStyle)
{
    public static DesignTokenStyleOverrides Empty { get; } = new(string.Empty);
}

public sealed class DesignTokenStyleRenderer : IDesignTokenStyleRenderer
{
    public DesignTokenStyleOverrides GetElementStyleOverrides(IPublishedContent? settingsContent) =>
        DesignTokenStyleOverrides.Empty;
}
