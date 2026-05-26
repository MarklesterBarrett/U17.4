using System.Text.Json;
using System.Text.Json.Nodes;
using Site17._4.ThemeWorkbench.Models;

namespace Site17._4.ThemeWorkbench.Services;

public sealed class DesignTokenDocumentStore
{
    private static readonly JsonSerializerOptions SerializerOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true
    };

    private readonly string _documentPath;

    public DesignTokenDocumentStore(IWebHostEnvironment webHostEnvironment)
    {
        var directory = Path.Combine(
            webHostEnvironment.ContentRootPath,
            "umbraco",
            "Data",
            "ThemeWorkbench");
        Directory.CreateDirectory(directory);
        _documentPath = Path.Combine(directory, "DesignTokenDocument.json");
    }

    public async Task<DesignTokenDocument> GetAsync(CancellationToken cancellationToken = default)
    {
        if (!File.Exists(_documentPath))
        {
            var seed = CreateSeedDocument();
            await SaveAsync(seed, cancellationToken);
            return seed;
        }

        await using var stream = File.OpenRead(_documentPath);
        var document = await JsonSerializer.DeserializeAsync<DesignTokenDocument>(
            stream,
            SerializerOptions,
            cancellationToken);

        var result = document ?? CreateSeedDocument();
        EnsureStarterColorPaths(result.Json);
        DesignTokenDocumentNormalizer.Normalize(result.Json);
        RemoveOwnershipMetadata(result.Json);
        return result;
    }

    public async Task SaveAsync(DesignTokenDocument document, CancellationToken cancellationToken = default)
    {
        document.UpdatedDateUtc = DateTime.UtcNow;
        await using var stream = File.Create(_documentPath);
        await JsonSerializer.SerializeAsync(stream, document, SerializerOptions, cancellationToken);
    }

    public async Task<string> GetRawJsonAsync(CancellationToken cancellationToken = default)
    {
        var document = await GetAsync(cancellationToken);
        return document.Json.ToJsonString(SerializerOptions);
    }

    private static DesignTokenDocument CreateSeedDocument()
    {
        var now = DateTime.UtcNow;
        return new DesignTokenDocument
        {
            Id = Guid.NewGuid(),
            Name = "Default Theme",
            Status = "draft",
            CreatedDateUtc = now,
            UpdatedDateUtc = now,
            Active = true,
            Json = new JsonObject
            {
                ["color"] = new JsonObject
                {
                    ["brand"] = new JsonObject
                    {
                        ["primary"] = CreateToken(
                            "#0055ff",
                            "Primary brand colour",
                            "Brand Primary"),
                        ["neutral"] = new JsonObject
                        {
                            ["white"] = CreateToken(
                                "#ffffff",
                                "Neutral white",
                                "Neutral White"),
                            ["ink"] = CreateToken(
                                "#172033",
                                "Dark neutral colour",
                                "Neutral Ink")
                        }
                    }
                },
                ["themes"] = new JsonObject
                {
                    [DesignTokenDocumentNormalizer.DefaultThemeKey] = new JsonObject
                    {
                        ["semantic"] = new JsonObject
                        {
                            ["action"] = new JsonObject
                            {
                                ["primary"] = new JsonObject
                                {
                                    ["background"] = CreateReferenceToken(
                                        "{color.brand.primary}",
                                        "Primary Button Background"),
                                    ["foreground"] = CreateReferenceToken(
                                        "{color.brand.neutral.white}",
                                        "Primary Button Foreground")
                                }
                            },
                            ["surface"] = new JsonObject
                            {
                                ["card"] = new JsonObject
                                {
                                    ["background"] = CreateReferenceToken(
                                        "{color.brand.neutral.white}",
                                        "Card Background")
                                }
                            },
                            ["text"] = new JsonObject
                            {
                                ["default"] = CreateReferenceToken(
                                    "{color.brand.neutral.ink}",
                                    "Default Text")
                            }
                        }
                    }
                },
                ["componentTokens"] = new JsonObject
                {
                    ["button"] = new JsonObject
                    {
                        ["primary"] = new JsonObject
                        {
                            ["background"] = CreateReferenceToken(
                                "{semantic.action.primary.background}",
                                "Button Primary Background"),
                            ["text"] = CreateReferenceToken(
                                "{semantic.action.primary.foreground}",
                                "Button Primary Text")
                        },
                        ["secondary"] = new JsonObject
                        {
                            ["border"] = CreateReferenceToken(
                                "{semantic.action.primary.background}",
                                "Button Secondary Border"),
                            ["text"] = CreateReferenceToken(
                                "{semantic.action.primary.background}",
                                "Button Secondary Text")
                        }
                    },
                    ["surface"] = new JsonObject
                    {
                        ["card"] = new JsonObject
                        {
                            ["background"] = CreateReferenceToken(
                                "{semantic.surface.card.background}",
                                "Surface Card Background")
                        }
                    },
                    ["alert"] = new JsonObject
                    {
                        ["border"] = CreateReferenceToken(
                            "{semantic.action.primary.background}",
                            "Alert Border")
                    }
                }
            }
        };
    }

    private static void EnsureStarterColorPaths(JsonObject root)
    {
        var color = root["color"] as JsonObject;
        if (color is null)
        {
            return;
        }

        color["brand"] ??= new JsonObject();
        var brand = color["brand"] as JsonObject;
        if (brand is null)
        {
            return;
        }

        brand["neutral"] ??= new JsonObject();
        var brandNeutral = brand["neutral"] as JsonObject;
        var legacyNeutral = color["neutral"] as JsonObject;

        MoveLegacyStarterToken(legacyNeutral, brandNeutral, "white");
        MoveLegacyStarterToken(legacyNeutral, brandNeutral, "ink");

        if (legacyNeutral is not null && legacyNeutral.Count == 0)
        {
            color.Remove("neutral");
        }
    }

    private static void MoveLegacyStarterToken(JsonObject? source, JsonObject? target, string key)
    {
        if (target is null || target[key] is not null || source?[key] is not JsonObject token)
        {
            return;
        }

        target[key] = token.DeepClone();
        source.Remove(key);
    }

    private static JsonObject CreateToken(
        string value,
        string description,
        string label)
        => new()
        {
            ["$type"] = "color",
            ["$value"] = value,
            ["$description"] = description,
            ["$extensions"] = new JsonObject
            {
                ["themeWorkbench"] = new JsonObject
                {
                    ["label"] = label
                }
            }
        };

    private static JsonObject CreateReferenceToken(string value, string label)
        => new()
        {
            ["$type"] = "color",
            ["$value"] = value,
            ["$extensions"] = new JsonObject
            {
                ["themeWorkbench"] = new JsonObject
                {
                    ["label"] = label
                }
            }
        };

    private static void RemoveOwnershipMetadata(JsonObject root)
    {
        foreach (var (_, token) in GetTokens(root))
        {
            var themeWorkbench = token["$extensions"]?["themeWorkbench"] as JsonObject;
            themeWorkbench?.Remove("removable");
        }
    }

    private static IEnumerable<(string Path, JsonObject Token)> GetTokens(JsonObject root)
    {
        return Traverse(root, null);

        static IEnumerable<(string Path, JsonObject Token)> Traverse(JsonObject current, string? path)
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

                foreach (var nested in Traverse(child, currentPath))
                {
                    yield return nested;
                }
            }
        }
    }
}
