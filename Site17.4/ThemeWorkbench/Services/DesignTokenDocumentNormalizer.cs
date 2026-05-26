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
        EnsureStarterComponentTokens(root);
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

    private static void EnsureStarterComponentTokens(JsonObject root)
    {
        var componentRoot = GetComponentTokenRoot(root);
        EnsureReferenceToken(componentRoot, "button.primary.background", "{semantic.action.primary.background}", "Button Primary Background");
        EnsureReferenceToken(componentRoot, "button.primary.text", "{semantic.action.primary.foreground}", "Button Primary Text");
        EnsureReferenceToken(componentRoot, "button.secondary.border", "{semantic.action.primary.background}", "Button Secondary Border");
        EnsureReferenceToken(componentRoot, "button.secondary.text", "{semantic.action.primary.background}", "Button Secondary Text");
        EnsureReferenceToken(componentRoot, "surface.card.background", "{semantic.surface.card.background}", "Surface Card Background");
        EnsureReferenceToken(componentRoot, "alert.border", "{semantic.action.primary.background}", "Alert Border");
    }

    private static void EnsureReferenceToken(JsonObject root, string path, string value, string label)
    {
        var token = EnsureTokenPath(root, path);
        if (token.ContainsKey("$type") && token.ContainsKey("$value"))
        {
            return;
        }

        token["$type"] = "color";
        token["$value"] = value;
        token["$extensions"] ??= new JsonObject();
        token["$extensions"]!["themeWorkbench"] = new JsonObject
        {
            ["label"] = label
        };
    }

    private static JsonObject EnsureTokenPath(JsonObject root, string tokenPath)
    {
        var segments = tokenPath.Split('.', StringSplitOptions.RemoveEmptyEntries);
        JsonObject current = root;
        for (var index = 0; index < segments.Length; index++)
        {
            var segment = segments[index];
            var isLeaf = index == segments.Length - 1;

            if (isLeaf)
            {
                current[segment] = current[segment] as JsonObject ?? new JsonObject();
                return (JsonObject)current[segment]!;
            }

            current[segment] = current[segment] as JsonObject ?? new JsonObject();
            current = (JsonObject)current[segment]!;
        }

        throw new InvalidOperationException("Invalid token path.");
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
