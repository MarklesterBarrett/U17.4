using System.Text;
namespace Site17._4.ThemeWorkbench.Services;

public sealed partial class DesignTokenCssGenerator
{
    public string Generate(DesignTokenCssModel model, bool includeAdditionalThemes = false)
    {
        var builder = new StringBuilder();
        AppendBlock(builder, ":root", BuildRootLines(model));

        // V1 renders one active/default theme only. Selector generation is already isolated
        // so later work can emit extra theme blocks without changing token storage.
        if (includeAdditionalThemes)
        {
            foreach (var theme in model.SemanticTokensByTheme
                         .Where(entry => !string.Equals(entry.Key, model.ActiveThemeKey, StringComparison.Ordinal))
                         .OrderBy(entry => entry.Key, StringComparer.Ordinal))
            {
                AppendBlock(builder, $"[data-theme=\"{theme.Key}\"]", BuildThemeLines(theme.Value));
            }
        }

        return builder.ToString();
    }

    private static IReadOnlyList<string> BuildRootLines(DesignTokenCssModel model)
    {
        var lines = new List<string>();
        lines.AddRange(model.PrimitiveTokens
            .OrderBy(token => token.Path, StringComparer.Ordinal)
            .Select(token => $"  --{ToCssName(token.Path)}: {token.ResolvedValue};"));

        if (model.SemanticTokensByTheme.TryGetValue(model.ActiveThemeKey, out var activeThemeTokens))
        {
            lines.AddRange(BuildThemeLines(activeThemeTokens));
        }

        lines.AddRange(model.ComponentTokens
            .OrderBy(token => token.Path, StringComparer.Ordinal)
            .Select(token => $"  --{ToCssName(token.Path)}: {BuildCssValue(token.Value)};"));

        return lines;
    }

    private static IReadOnlyList<string> BuildThemeLines(IReadOnlyList<CssTokenModel> tokens)
        => tokens
            .OrderBy(token => token.Path, StringComparer.Ordinal)
            .Select(token => $"  --{ToCssName(token.Path)}: {BuildCssValue(token.Value)};")
            .ToList();

    private static string BuildCssValue(string rawValue)
        => ReferenceRegex()
            .Replace(rawValue, match => $"var(--{ToCssName(match.Groups[1].Value)})");

    private static string ToCssName(string path)
        => path.Replace('.', '-');

    private static void AppendBlock(StringBuilder builder, string selector, IReadOnlyList<string> lines)
    {
        builder.Append(selector);
        builder.AppendLine();
        builder.AppendLine("{");
        foreach (var line in lines)
        {
            builder.AppendLine(line);
        }

        builder.AppendLine("}");
    }

    [System.Text.RegularExpressions.GeneratedRegex("\\{([^}]+)\\}")]
    private static partial System.Text.RegularExpressions.Regex ReferenceRegex();
}

public sealed record CssTokenModel(string Path, string Value, string ResolvedValue);

public sealed class DesignTokenCssModel
{
    public string ActiveThemeKey { get; init; } = string.Empty;

    public IReadOnlyList<CssTokenModel> PrimitiveTokens { get; init; } = [];

    public IReadOnlyDictionary<string, IReadOnlyList<CssTokenModel>> SemanticTokensByTheme { get; init; } =
        new Dictionary<string, IReadOnlyList<CssTokenModel>>(StringComparer.Ordinal);

    public IReadOnlyList<CssTokenModel> ComponentTokens { get; init; } = [];
}
