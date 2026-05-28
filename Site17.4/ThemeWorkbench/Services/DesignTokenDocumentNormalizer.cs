using System.Text.Json.Nodes;

namespace Site17._4.ThemeWorkbench.Services;

internal static class DesignTokenDocumentNormalizer
{
    internal const string DefaultThemeKey = "default";
    private const string ThemesRootKey = "themes";
    private const string SemanticRootKey = "semantic";
    private const string ComponentTokensRootKey = "componentTokens";

    public static void Normalize(JsonObject root)
    {
        EnsureThemesRoot(root);
        MigrateLegacySemanticRoot(root);
        MigrateLegacyComponentRoot(root, "component");
        MigrateLegacyComponentRoot(root, "components");
        EnsureThemeSemanticRoot(root, DefaultThemeKey);
        EnsureComponentTokenRoot(root);
    }

    public static string GetActiveThemeKey(JsonObject root)
    {
        // V1 stays intentionally single-theme. Keep this selector isolated so later UI work
        // can switch themes without changing storage or logical token names.
        Normalize(root);
        return DefaultThemeKey;
    }

    public static JsonObject GetTheme(JsonObject root, string themeKey)
    {
        EnsureThemesRoot(root);
        var themes = (JsonObject)root[ThemesRootKey]!;
        themes[themeKey] ??= new JsonObject();
        return (JsonObject)themes[themeKey]!;
    }

    public static JsonObject GetThemeSemanticRoot(JsonObject root, string themeKey)
    {
        var theme = GetTheme(root, themeKey);
        theme[SemanticRootKey] ??= new JsonObject();
        return (JsonObject)theme[SemanticRootKey]!;
    }

    public static JsonObject GetComponentTokenRoot(JsonObject root)
    {
        EnsureComponentTokenRoot(root);
        return (JsonObject)root[ComponentTokensRootKey]!;
    }

    public static IEnumerable<(string ThemeKey, string Path, JsonObject Token)> GetThemeSemanticTokens(JsonObject root)
    {
        Normalize(root);
        var themes = (JsonObject)root[ThemesRootKey]!;
        foreach (var themeEntry in themes)
        {
            if (themeEntry.Value is not JsonObject theme)
            {
                continue;
            }

            if (theme[SemanticRootKey] is not JsonObject semanticRoot)
            {
                continue;
            }

            foreach (var token in TraverseTokens(semanticRoot, SemanticRootKey))
            {
                yield return (themeEntry.Key, token.Path, token.Token);
            }
        }
    }

    public static IEnumerable<(string Path, JsonObject Token)> GetComponentTokens(JsonObject root)
    {
        Normalize(root);
        if (root[ComponentTokensRootKey] is not JsonObject componentRoot)
        {
            yield break;
        }

        foreach (var token in TraverseTokens(componentRoot, null))
        {
            yield return token;
        }
    }

    private static void EnsureThemesRoot(JsonObject root)
    {
        root[ThemesRootKey] ??= new JsonObject();
    }

    private static void EnsureThemeSemanticRoot(JsonObject root, string themeKey)
    {
        _ = GetThemeSemanticRoot(root, themeKey);
    }

    private static void EnsureComponentTokenRoot(JsonObject root)
    {
        root[ComponentTokensRootKey] ??= new JsonObject();
    }

    private static void MigrateLegacySemanticRoot(JsonObject root)
    {
        if (root[SemanticRootKey] is not JsonObject legacySemanticRoot)
        {
            return;
        }

        var defaultSemanticRoot = GetThemeSemanticRoot(root, DefaultThemeKey);
        MergeObjects(defaultSemanticRoot, legacySemanticRoot);
        root.Remove(SemanticRootKey);
    }

    private static void MigrateLegacyComponentRoot(JsonObject root, string legacyKey)
    {
        if (root[legacyKey] is not JsonObject legacyComponentRoot)
        {
            return;
        }

        var componentRoot = GetComponentTokenRoot(root);
        MergeObjects(componentRoot, legacyComponentRoot);
        root.Remove(legacyKey);
    }

    private static IEnumerable<(string Path, JsonObject Token)> TraverseTokens(JsonObject current, string? path)
    {
        foreach (var property in current)
        {
            if (property.Value is not JsonObject child)
            {
                continue;
            }

            var currentPath = string.IsNullOrWhiteSpace(path)
                ? property.Key
                : $"{path}.{property.Key}";

            if (child.ContainsKey("$type") && child.ContainsKey("$value"))
            {
                yield return (currentPath, child);
                continue;
            }

            foreach (var nested in TraverseTokens(child, currentPath))
            {
                yield return nested;
            }
        }
    }

    private static void MergeObjects(JsonObject target, JsonObject source)
    {
        foreach (var property in source)
        {
            if (property.Value is JsonObject sourceChild)
            {
                target[property.Key] = target[property.Key] as JsonObject ?? new JsonObject();
                MergeObjects((JsonObject)target[property.Key]!, sourceChild);
                continue;
            }

            if (target[property.Key] is null)
            {
                target[property.Key] = property.Value?.DeepClone();
            }
        }
    }
}
