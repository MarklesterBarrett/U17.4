using Site.DesignTokens;
using Site17._4.ThemeWorkbench.Services;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;

namespace Site17._4.ThemeWorkbench;

public sealed class ThemeWorkbenchComposer : IComposer
{
    public void Compose(IUmbracoBuilder builder)
    {
        builder.Services.AddSingleton<DesignTokenCssGenerator>();
        builder.Services.AddSingleton<DesignTokenBuildService>();
        builder.Services.AddSingleton<DesignTokenDocumentStore>();
        builder.Services.AddSingleton<ISiteSettingsResolver, SiteSettingsResolver>();
        builder.Services.AddSingleton<IDesignTokenStyleRenderer, DesignTokenStyleRenderer>();
    }
}
