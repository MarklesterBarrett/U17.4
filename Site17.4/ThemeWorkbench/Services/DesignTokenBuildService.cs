using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using System.Globalization;
using Site17._4.ThemeWorkbench.Models;

namespace Site17._4.ThemeWorkbench.Services;

public sealed partial class DesignTokenBuildService
{
    private const string ColorPrefix = "color.";
    private const string FontWeightPrefix = "font-weight.";
    private const string FontFamilyPrefix = "font-family.";
    private const string NumberPrefix = "number.";
    private const string DurationPrefix = "duration.";
    private const string DimensionPrefix = "dimension.";
    private static readonly string[] EditablePrimitiveTypes =
    [
        "color",
        "fontWeight",
        "fontFamily",
        "number",
        "duration",
        "dimension"
    ];
    private static readonly string[] SupportedTokenTypes =
    [
        "color",
        "dimension",
        "typography",
        "fontFamily",
        "fontWeight",
        "duration",
        "number",
        "shadow",
        "border"
    ];

    private static readonly JsonSerializerOptions JsonSerializerOptions = new()
    {
        WriteIndented = true
    };

    private readonly DesignTokenCssGenerator _cssGenerator;
    private readonly IWebHostEnvironment _webHostEnvironment;

    public DesignTokenBuildService(
        DesignTokenCssGenerator cssGenerator,
        IWebHostEnvironment webHostEnvironment)
    {
        _cssGenerator = cssGenerator;
        _webHostEnvironment = webHostEnvironment;
    }

    public ThemeWorkbenchState BuildState(DesignTokenDocument document)
    {
        DesignTokenDocumentNormalizer.Normalize(document.Json);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(document.Json);
        var logicalTokens = BuildLogicalTokens(document.Json, activeThemeKey);
        var graph = BuildDependencyGraph(logicalTokens);
        var reverseGraph = BuildReverseDependencyGraph(graph);
        var resolvedTokens = ResolveAllTokens(logicalTokens, graph);
        var validationMessages = Validate(logicalTokens, resolvedTokens.Errors);
        var publishedCss = ReadPublishedCss();

        var foundationPrimitives = logicalTokens
            .Where(x => x.Kind == LogicalTokenKind.Primitive && IsFoundationPrimitive(x.Path, x.Token))
            .Select(x => BuildTokenListItem(x.Path, x.Token, reverseGraph, resolvedTokens.Values))
            .OrderBy(x => x.Label, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var semanticTokens = logicalTokens
            .Where(x => x.Kind == LogicalTokenKind.Semantic)
            .Select(x => new SemanticTokenItem
            {
                Label = GetLabel(x.Token, x.Path),
                Path = x.Path,
                Value = GetTokenValueString(x.Token["$value"]),
                ResolvedValue = resolvedTokens.Values.GetValueOrDefault(x.Path, string.Empty),
                Dependencies = graph.GetValueOrDefault(x.Path, [])
            })
            .OrderBy(x => x.Label, StringComparer.OrdinalIgnoreCase)
            .ToList();

        return new ThemeWorkbenchState
        {
            Id = document.Id,
            Name = document.Name,
            Status = document.Status,
            ActiveThemeKey = activeThemeKey,
            UpdatedDateUtc = document.UpdatedDateUtc,
            FoundationPrimitives = foundationPrimitives,
            SemanticTokens = semanticTokens,
            TokenJson = document.Json.ToJsonString(JsonSerializerOptions),
            DraftCss = _cssGenerator.Generate(BuildCssModel(activeThemeKey, logicalTokens, resolvedTokens.Values)),
            PublishedCss = publishedCss,
            DependencyGraph = graph.ToDictionary(x => x.Key, x => (IReadOnlyList<string>)x.Value),
            ValidationMessages = validationMessages
        };
    }

    public DeleteTokenResult CanDeleteFoundationPrimitive(DesignTokenDocument document, string tokenPath)
    {
        var token = FindToken(document.Json, tokenPath);
        if (token is null)
        {
            return new DeleteTokenResult
            {
                CanDelete = false,
                TokenPath = tokenPath,
                Message = "Token not found."
            };
        }

        var graph = BuildDependencyGraph(document.Json);
        var reverseGraph = BuildReverseDependencyGraph(graph);
        var dependents = reverseGraph.GetValueOrDefault(tokenPath, []);
        var label = GetLabel(token, tokenPath);

        if (dependents.Count > 0)
        {
            return new DeleteTokenResult
            {
                CanDelete = false,
                TokenPath = tokenPath,
                Label = label,
                Dependents = dependents.Select(GetFriendlyLabelFromPath).ToList(),
                Message = $"Cannot delete {label}."
            };
        }

        return new DeleteTokenResult
        {
            CanDelete = true,
            TokenPath = tokenPath,
            Label = label,
            Dependents = []
        };
    }

    public void UpsertFoundationPrimitive(DesignTokenDocument document, TokenEditorModel model)
    {
        ValidateFoundationPrimitiveEditor(model);

        var workingJson = (JsonObject)document.Json.DeepClone();
        DesignTokenDocumentNormalizer.Normalize(workingJson);
        var tokenPath = ResolvePrimitivePath(workingJson, model);
        var originalPath = model.OriginalPath?.Trim();
        var isRename = !string.IsNullOrWhiteSpace(originalPath) &&
            !string.Equals(originalPath, tokenPath, StringComparison.Ordinal);

        if (isRename)
        {
            RenameFoundationPrimitive(workingJson, model, originalPath!, tokenPath);
        }
        else
        {
            UpsertFoundationPrimitiveNode(workingJson, model, tokenPath);
        }

        ValidateDocumentOrThrow(workingJson);
        document.Json = workingJson;
    }

    public void DeleteFoundationPrimitive(DesignTokenDocument document, string tokenPath)
    {
        var deleteCheck = CanDeleteFoundationPrimitive(document, tokenPath);
        if (!deleteCheck.CanDelete)
        {
            throw new InvalidOperationException(deleteCheck.Message);
        }

        RemoveToken(document.Json, tokenPath);
    }

    public JsonObject ParseImportJson(string json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            throw new InvalidOperationException("Import JSON is empty.");
        }

        JsonNode? node;

        try
        {
            node = JsonNode.Parse(json);
        }
        catch (JsonException exception)
        {
            throw new InvalidOperationException("Import JSON is invalid.", exception);
        }

        if (node is not JsonObject jsonObject)
        {
            throw new InvalidOperationException("Import JSON must be an object.");
        }

        DesignTokenDocumentNormalizer.Normalize(jsonObject);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(jsonObject);
        var logicalTokens = BuildLogicalTokens(jsonObject, activeThemeKey);
        var resolvedTokens = ResolveAllTokens(logicalTokens, BuildDependencyGraph(logicalTokens));
        var messages = Validate(logicalTokens, resolvedTokens.Errors);
        if (messages.Count > 0)
        {
            throw new InvalidOperationException(string.Join(" ", messages));
        }

        return jsonObject;
    }

    public async Task PublishAsync(DesignTokenDocument document, CancellationToken cancellationToken = default)
    {
        DesignTokenDocumentNormalizer.Normalize(document.Json);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(document.Json);
        var logicalTokens = BuildLogicalTokens(document.Json, activeThemeKey);
        var graph = BuildDependencyGraph(logicalTokens);
        var resolvedTokens = ResolveAllTokens(logicalTokens, graph);
        var messages = Validate(logicalTokens, resolvedTokens.Errors);
        if (messages.Count > 0)
        {
            throw new InvalidOperationException(string.Join(Environment.NewLine, messages));
        }

        var css = _cssGenerator.Generate(BuildCssModel(activeThemeKey, logicalTokens, resolvedTokens.Values));
        var cssDirectory = Path.Combine(_webHostEnvironment.WebRootPath, "css");
        Directory.CreateDirectory(cssDirectory);
        var finalPath = Path.Combine(cssDirectory, "generated-tokens.css");
        var tempPath = Path.Combine(cssDirectory, "generated-tokens.css.tmp");

        await File.WriteAllTextAsync(tempPath, css, cancellationToken);
        File.Move(tempPath, finalPath, overwrite: true);
    }

    public IReadOnlyDictionary<string, List<string>> BuildDependencyGraph(JsonObject root)
    {
        DesignTokenDocumentNormalizer.Normalize(root);
        var logicalTokens = BuildLogicalTokens(root, DesignTokenDocumentNormalizer.GetActiveThemeKey(root));
        return BuildDependencyGraph(logicalTokens);
    }

    private static IReadOnlyDictionary<string, List<string>> BuildDependencyGraph(
        IReadOnlyList<LogicalTokenEntry> tokens)
    {
        var graph = new Dictionary<string, List<string>>(StringComparer.Ordinal);
        foreach (var entry in tokens)
        {
            graph[entry.Path] = ExtractReferences(entry.Token["$value"]).ToList();
        }

        return graph;
    }

    private static void ValidateFoundationPrimitiveEditor(TokenEditorModel model)
    {
        EnsureSupportedPrimitiveType(model.Type);

        if (string.IsNullOrWhiteSpace(model.Label))
        {
            throw new InvalidOperationException("Label is required.");
        }

        ValidatePrimitiveAlias(BuildPrimitiveAlias(model.Label));
        ValidatePrimitiveValue(model.Type, model.Value.Trim(), model.Unit?.Trim());
    }

    private static void EnsureSupportedPrimitiveType(string? type)
    {
        if (!EditablePrimitiveTypes.Contains(type ?? string.Empty, StringComparer.Ordinal))
        {
            throw new InvalidOperationException("Unsupported primitive type.");
        }
    }

    private static void EnsureFoundationPrimitivePath(string path, string type)
    {
        var expectedPrefix = GetPrimitivePrefix(type);
        if (!path.StartsWith(expectedPrefix, StringComparison.Ordinal))
        {
            throw new InvalidOperationException($"Foundation {type} tokens must live under the {expectedPrefix.TrimEnd('.')} namespace.");
        }
    }

    private static TokenListItem BuildTokenListItem(
        string path,
        JsonObject token,
        IReadOnlyDictionary<string, List<string>> reverseGraph,
        IReadOnlyDictionary<string, string> resolvedTokens)
        => new()
        {
            Id = GetTokenId(token, path),
            Type = GetString(token, "$type"),
            Label = GetLabel(token, path),
            Path = path,
            Value = GetPrimitiveEditorValue(token),
            Unit = GetPrimitiveUnit(token),
            Description = GetOptionalString(token, "$description"),
            GeneratedCssVariable = $"--{path.Replace('.', '-')}",
            ResolvedValue = resolvedTokens.GetValueOrDefault(path, string.Empty),
            UsageCount = reverseGraph.GetValueOrDefault(path, []).Count,
            Dependencies = ExtractReferences(token["$value"]).ToList(),
            RawToken = (JsonObject)token.DeepClone()
        };

    private static IReadOnlyDictionary<string, List<string>> BuildReverseDependencyGraph(
        IReadOnlyDictionary<string, List<string>> graph)
    {
        var reverse = new Dictionary<string, List<string>>(StringComparer.Ordinal);
        foreach (var (path, dependencies) in graph)
        {
            reverse.TryAdd(path, []);
            foreach (var dependency in dependencies)
            {
                reverse.TryAdd(dependency, []);
                reverse[dependency].Add(path);
            }
        }

        return reverse;
    }

    private static IReadOnlyList<LogicalTokenEntry> BuildLogicalTokens(JsonObject root, string activeThemeKey)
    {
        var tokens = new List<LogicalTokenEntry>();

        tokens.AddRange(GetTokens(root)
            .Where(x => !x.Path.StartsWith("themes.", StringComparison.Ordinal) &&
                        !x.Path.StartsWith("componentTokens.", StringComparison.Ordinal))
            .Select(x => new LogicalTokenEntry(x.Path, x.Token, LogicalTokenKind.Primitive)));

        tokens.AddRange(DesignTokenDocumentNormalizer
            .GetThemeSemanticTokens(root)
            .Where(x => string.Equals(x.ThemeKey, activeThemeKey, StringComparison.Ordinal))
            .Select(x => new LogicalTokenEntry(x.Path, x.Token, LogicalTokenKind.Semantic)));

        tokens.AddRange(DesignTokenDocumentNormalizer
            .GetComponentTokens(root)
            .Select(x => new LogicalTokenEntry(x.Path, x.Token, LogicalTokenKind.Component)));

        return tokens;
    }

    private static DesignTokenCssModel BuildCssModel(
        string activeThemeKey,
        IReadOnlyList<LogicalTokenEntry> logicalTokens,
        IReadOnlyDictionary<string, string> resolvedTokens)
    {
        var primitives = logicalTokens
            .Where(x => x.Kind == LogicalTokenKind.Primitive)
            .Select(x => new CssTokenModel(
                x.Path,
                GetTokenValueString(x.Token["$value"]),
                resolvedTokens.GetValueOrDefault(x.Path, string.Empty)))
            .ToList();

        var semanticTokens = logicalTokens
            .Where(x => x.Kind == LogicalTokenKind.Semantic)
            .Select(x => new CssTokenModel(
                x.Path,
                GetTokenValueString(x.Token["$value"]),
                resolvedTokens.GetValueOrDefault(x.Path, string.Empty)))
            .ToList();

        var componentTokens = logicalTokens
            .Where(x => x.Kind == LogicalTokenKind.Component)
            .Select(x => new CssTokenModel(
                x.Path,
                GetTokenValueString(x.Token["$value"]),
                resolvedTokens.GetValueOrDefault(x.Path, string.Empty)))
            .ToList();

        return new DesignTokenCssModel
        {
            ActiveThemeKey = activeThemeKey,
            PrimitiveTokens = primitives,
            SemanticTokensByTheme = new Dictionary<string, IReadOnlyList<CssTokenModel>>(StringComparer.Ordinal)
            {
                [activeThemeKey] = semanticTokens
            },
            ComponentTokens = componentTokens
        };
    }

    private static (Dictionary<string, string> Values, List<string> Errors) ResolveAllTokens(
        IReadOnlyList<LogicalTokenEntry> tokens,
        IReadOnlyDictionary<string, List<string>> graph)
    {
        var tokenMap = tokens.ToDictionary(x => x.Path, x => x.Token, StringComparer.Ordinal);
        var resolved = new Dictionary<string, string>(StringComparer.Ordinal);
        var errors = new List<string>();
        var visiting = new HashSet<string>(StringComparer.Ordinal);
        var stack = new List<string>();

        string Resolve(string path)
        {
            if (resolved.TryGetValue(path, out var existing))
            {
                return existing;
            }

            if (!tokenMap.TryGetValue(path, out var token))
            {
                errors.Add($"Reference target '{path}' does not exist.");
                return string.Empty;
            }

            if (!visiting.Add(path))
            {
                errors.Add(BuildCircularReferenceMessage(stack, path));
                return string.Empty;
            }

            stack.Add(path);
            var rawValue = GetResolvedTokenValueString(token);
            var references = ExtractReferences(token["$value"]).ToList();
            var resolvedValue = references.Count == 1 && rawValue == $"{{{references[0]}}}"
                ? Resolve(references[0])
                : ReplaceReferences(rawValue, Resolve);

            stack.RemoveAt(stack.Count - 1);
            visiting.Remove(path);
            resolved[path] = resolvedValue;
            return resolvedValue;
        }

        foreach (var path in graph.Keys)
        {
            Resolve(path);
        }

        return (resolved, errors.Distinct(StringComparer.Ordinal).ToList());
    }

    private static string ReplaceReferences(string rawValue, Func<string, string> resolver)
        => ReferenceRegex().Replace(rawValue, match => resolver(match.Groups[1].Value));

    private static List<string> Validate(
        IReadOnlyList<LogicalTokenEntry> tokens,
        IReadOnlyList<string> resolveErrors)
    {
        var messages = new List<string>(resolveErrors);
        var tokenKinds = tokens.ToDictionary(x => x.Path, x => x.Kind, StringComparer.Ordinal);
        foreach (var entry in tokens)
        {
            var type = GetString(entry.Token, "$type");
            if (!SupportedTokenTypes.Contains(type, StringComparer.Ordinal))
            {
                messages.Add($"Unsupported token type '{type}' at '{entry.Path}'.");
            }

            if (type == "color")
            {
                var value = GetTokenValueString(entry.Token["$value"]);
                var isReference = ExtractReferences(entry.Token["$value"]).Any();
                if (!isReference && !ColorValueRegex().IsMatch(value))
                {
                    messages.Add($"Invalid color value at '{entry.Path}'.");
                }
            }

            var references = ExtractReferences(entry.Token["$value"]).ToList();
            if (entry.Kind == LogicalTokenKind.Semantic)
            {
                if (references.Count == 0)
                {
                    messages.Add($"Semantic token '{entry.Path}' must reference a primitive token in the active theme.");
                }
                else if (references.Any(reference =>
                             !tokenKinds.TryGetValue(reference, out var referenceKind) ||
                             referenceKind != LogicalTokenKind.Primitive))
                {
                    messages.Add($"Semantic token '{entry.Path}' can only reference primitive tokens.");
                }
            }

            if (entry.Kind == LogicalTokenKind.Component)
            {
                if (references.Count == 0)
                {
                    messages.Add($"Component token '{entry.Path}' must reference a semantic token.");
                }
                else if (references.Any(reference =>
                             !tokenKinds.TryGetValue(reference, out var referenceKind) ||
                             referenceKind != LogicalTokenKind.Semantic))
                {
                    messages.Add($"Component token '{entry.Path}' can only reference semantic tokens.");
                }
            }

            if (type == "fontWeight")
            {
                var value = GetTokenValueString(entry.Token["$value"]);
                var isReference = references.Count > 0;
                if (!isReference && !TryParseFontWeight(value, out _))
                {
                    messages.Add($"Invalid fontWeight value at '{entry.Path}'.");
                }
            }

            if (type == "fontFamily")
            {
                var value = GetTokenValueString(entry.Token["$value"]);
                var isReference = references.Count > 0;
                if (!isReference && !IsValidFontFamilyValue(value))
                {
                    messages.Add($"Invalid fontFamily value at '{entry.Path}'.");
                }
            }

            if (type == "number")
            {
                var value = GetTokenValueString(entry.Token["$value"]);
                var isReference = references.Count > 0;
                if (!isReference && !IsValidNumberValue(value))
                {
                    messages.Add($"Invalid number value at '{entry.Path}'.");
                }
            }

            if (type == "duration")
            {
                var isReference = references.Count > 0;
                if (!isReference)
                {
                    var durationValue = GetDurationParts(entry.Token["$value"]);
                    if (durationValue is null)
                    {
                        messages.Add($"Invalid duration value at '{entry.Path}'.");
                    }
                    else
                    {
                        var message = GetDurationValidationMessage(
                            durationValue.Value.Value.ToString(CultureInfo.InvariantCulture),
                            durationValue.Value.Unit);
                        if (message is not null)
                        {
                            messages.Add($"{message} At '{entry.Path}'.");
                        }
                    }
                }
            }

            if (type == "dimension")
            {
                var isReference = references.Count > 0;
                if (!isReference)
                {
                    var dimensionValue = GetDimensionParts(entry.Token["$value"]);
                    if (dimensionValue is null)
                    {
                        messages.Add($"Invalid dimension value at '{entry.Path}'.");
                    }
                    else
                    {
                        var message = GetDimensionValidationMessage(
                            dimensionValue.Value.Value.ToString(CultureInfo.InvariantCulture),
                            dimensionValue.Value.Unit);
                        if (message is not null)
                        {
                            messages.Add($"{message} At '{entry.Path}'.");
                        }
                    }
                }
            }
        }

        return messages.Distinct(StringComparer.Ordinal).ToList();
    }

    private string ReadPublishedCss()
    {
        var path = Path.Combine(_webHostEnvironment.WebRootPath, "css", "generated-tokens.css");
        return File.Exists(path) ? File.ReadAllText(path) : string.Empty;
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

    private static IEnumerable<(string Path, JsonObject Token)> GetTokensByPrefix(JsonObject root, string prefix)
        => GetTokens(root).Where(x => x.Path.StartsWith($"{prefix}.", StringComparison.Ordinal));

    private static JsonObject? FindToken(JsonObject root, string tokenPath)
        => GetTokens(root)
            .FirstOrDefault(x => x.Path.Equals(tokenPath, StringComparison.Ordinal))
            .Token;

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

    private static void RemoveToken(JsonObject root, string tokenPath)
    {
        var segments = tokenPath.Split('.', StringSplitOptions.RemoveEmptyEntries);
        JsonObject? current = root;
        for (var index = 0; index < segments.Length - 1; index++)
        {
            current = current?[segments[index]] as JsonObject;
            if (current is null)
            {
                return;
            }
        }

        current?.Remove(segments[^1]);
    }

    private static IEnumerable<string> ExtractReferences(JsonNode? value)
    {
        if (value is JsonValue valueNode && valueNode.TryGetValue<string>(out var stringValue))
        {
            return ExtractReferences(stringValue);
        }

        return [];
    }

    private static IEnumerable<string> ExtractReferences(string value)
        => ReferenceRegex().Matches(value).Select(x => x.Groups[1].Value);

    private static string ResolvePrimitivePath(JsonObject root, TokenEditorModel model)
    {
        var existingPath = model.OriginalPath?.Trim();
        var tokenPath = BuildPrimitivePathFromLabel(model.Label, model.Type);

        EnsureFoundationPrimitivePath(tokenPath, model.Type);
        if (!string.IsNullOrWhiteSpace(existingPath))
        {
            var existingNode = FindToken(root, existingPath);
            if (existingNode is null)
            {
                throw new InvalidOperationException($"Primitive {existingPath} was not found.");
            }

            if (!string.Equals(GetString(existingNode, "$type"), model.Type, StringComparison.Ordinal))
            {
                throw new InvalidOperationException("Primitive type cannot be changed.");
            }
        }

        if (PathExists(root, tokenPath, existingPath))
        {
            throw new DuplicatePrimitiveAliasException(GetAliasFromPath(tokenPath));
        }

        return tokenPath;
    }

    private static string ResolvePrimitiveId(TokenEditorModel model, string tokenPath)
        => !string.IsNullOrWhiteSpace(model.Id)
            ? model.Id.Trim()
            : $"primitive:{tokenPath}";

    private static string BuildPrimitivePathFromLabel(string label, string type)
    {
        var alias = BuildPrimitiveAlias(label);
        ValidatePrimitiveAlias(alias);
        return $"{GetPrimitivePrefix(type)}{alias}";
    }

    private static void ValidatePrimitiveAlias(string alias)
    {
        if (alias.Length < 2)
        {
            throw new InvalidOperationException("Alias must be at least 2 characters.");
        }

        if (!char.IsLetter(alias[0]))
        {
            throw new InvalidOperationException("Alias must start with a letter.");
        }

        if (!AliasCharactersRegex().IsMatch(alias))
        {
            throw new InvalidOperationException("Alias can only use lowercase letters, numbers and hyphens.");
        }

        if (alias.Contains("--", StringComparison.Ordinal))
        {
            throw new InvalidOperationException("Alias cannot contain repeated hyphens.");
        }

        if (!char.IsLetterOrDigit(alias[^1]))
        {
            throw new InvalidOperationException("Alias must end with a letter or number.");
        }
    }

    private static string BuildPrimitiveAlias(string label)
        => SeparatorRegex()
            .Replace(InvalidAliasCharactersRegex().Replace(label.Trim().ToLowerInvariant(), "-"), "-")
            .Trim('-');

    // Rename performs atomic reference migration. Either the renamed token path and every
    // dependent reference update together, or the document stays unchanged.
    private static void RenameFoundationPrimitive(
        JsonObject root,
        TokenEditorModel model,
        string originalPath,
        string newPath)
    {
        var existingNode = FindToken(root, originalPath) ??
            throw new InvalidOperationException($"Primitive {originalPath} was not found.");
        var replacementNode = (JsonObject)existingNode.DeepClone();

        replacementNode["$type"] = model.Type;
        SetPrimitiveTokenValue(replacementNode, model);
        replacementNode["$description"] = model.Description?.Trim();
        replacementNode["$extensions"] ??= new JsonObject();
        replacementNode["$extensions"]!["themeWorkbench"] = new JsonObject
        {
            ["id"] = ResolvePrimitiveId(model, newPath),
            ["label"] = model.Label.Trim()
        };

        RemoveToken(root, originalPath);
        var targetNode = EnsureTokenPath(root, newPath);
        targetNode.Clear();
        foreach (var property in replacementNode)
        {
            targetNode[property.Key] = property.Value?.DeepClone();
        }

        ReplaceReferenceStrings(root, $"{{{originalPath}}}", $"{{{newPath}}}");
    }

    private static void UpsertFoundationPrimitiveNode(JsonObject root, TokenEditorModel model, string tokenPath)
    {
        var primitiveNode = EnsureTokenPath(root, tokenPath);
        primitiveNode["$type"] = model.Type;
        SetPrimitiveTokenValue(primitiveNode, model);
        primitiveNode["$description"] = model.Description?.Trim();
        primitiveNode["$extensions"] ??= new JsonObject();
        primitiveNode["$extensions"]!["themeWorkbench"] = new JsonObject
        {
            ["id"] = ResolvePrimitiveId(model, tokenPath),
            ["label"] = model.Label.Trim()
        };
    }

    private void ValidateDocumentOrThrow(JsonObject root)
    {
        DesignTokenDocumentNormalizer.Normalize(root);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(root);
        var logicalTokens = BuildLogicalTokens(root, activeThemeKey);
        var graph = BuildDependencyGraph(logicalTokens);
        var resolvedTokens = ResolveAllTokens(logicalTokens, graph);
        var messages = Validate(logicalTokens, resolvedTokens.Errors);
        if (messages.Count > 0)
        {
            throw new InvalidOperationException(string.Join(Environment.NewLine, messages));
        }
    }

    private static string BuildCircularReferenceMessage(IReadOnlyList<string> stack, string repeatedPath)
    {
        var startIndex = stack
            .Select((path, index) => new { path, index })
            .FirstOrDefault(x => string.Equals(x.path, repeatedPath, StringComparison.Ordinal))
            ?.index ?? 0;
        var cycle = stack.Skip(startIndex).Append(repeatedPath).ToList();
        var uniqueCycle = cycle.Take(cycle.Count - 1).ToList();

        if (uniqueCycle.Count == 2)
        {
            return $"Circular reference detected between {uniqueCycle[0]} and {uniqueCycle[1]}.";
        }

        return $"Circular reference detected in token graph: {string.Join(" -> ", cycle)}.";
    }

    private static bool PathExists(JsonObject root, string tokenPath, string? ignoredPath = null)
        => GetTokens(root).Any(x =>
            string.Equals(x.Path, tokenPath, StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(x.Path, ignoredPath, StringComparison.OrdinalIgnoreCase));

    private static bool TokenExists(JsonObject root, string tokenPath)
        => GetTokens(root).Any(x => string.Equals(x.Path, tokenPath, StringComparison.Ordinal));

    private static string GetAliasFromPath(string path)
    {
        var separatorIndex = path.IndexOf('.');
        return separatorIndex >= 0 ? path[(separatorIndex + 1)..] : path;
    }

    private static string GetPrimitivePrefix(string type)
        => type switch
        {
            "color" => ColorPrefix,
            "fontWeight" => FontWeightPrefix,
            "fontFamily" => FontFamilyPrefix,
            "number" => NumberPrefix,
            "duration" => DurationPrefix,
            "dimension" => DimensionPrefix,
            _ => throw new InvalidOperationException("Unsupported primitive type.")
        };

    private static bool IsFoundationPrimitive(string path, JsonObject token)
    {
        var type = GetString(token, "$type");
        return type switch
        {
            "color" => path.StartsWith(ColorPrefix, StringComparison.Ordinal),
            "fontWeight" => path.StartsWith(FontWeightPrefix, StringComparison.Ordinal),
            "fontFamily" => path.StartsWith(FontFamilyPrefix, StringComparison.Ordinal),
            "number" => path.StartsWith(NumberPrefix, StringComparison.Ordinal),
            "duration" => path.StartsWith(DurationPrefix, StringComparison.Ordinal),
            "dimension" => path.StartsWith(DimensionPrefix, StringComparison.Ordinal),
            _ => false
        };
    }

    private static void ValidatePrimitiveValue(string type, string value, string? unit = null)
    {
        switch (type)
        {
            case "color":
                if (!ColorValueRegex().IsMatch(value))
                {
                    throw new InvalidOperationException("Colour value must be a valid hex colour.");
                }
                break;
            case "fontWeight":
                if (!TryParseFontWeight(value, out _))
                {
                    throw new InvalidOperationException("Font weight must be an integer between 1 and 1000.");
                }
                break;
            case "fontFamily":
                ValidateFontFamilyValue(value);
                break;
            case "number":
                ValidateNumberValue(value);
                break;
            case "duration":
                ValidateDurationValue(value, unit ?? string.Empty);
                break;
            case "dimension":
                ValidateDimensionValue(value, unit ?? string.Empty);
                break;
            default:
                throw new InvalidOperationException("Unsupported primitive type.");
        }
    }

    private static void SetPrimitiveTokenValue(JsonObject node, TokenEditorModel model)
    {
        switch (model.Type)
        {
            case "color":
                node["$value"] = model.Value.Trim();
                break;
            case "fontWeight":
                _ = TryParseFontWeight(model.Value.Trim(), out var fontWeight);
                node["$value"] = fontWeight;
                break;
            case "fontFamily":
                node["$value"] = model.Value.Trim();
                break;
            case "number":
                _ = decimal.TryParse(model.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var numberValue);
                node["$value"] = numberValue;
                break;
            case "duration":
                _ = decimal.TryParse(model.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var durationValue);
                node["$value"] = new JsonObject
                {
                    ["value"] = durationValue,
                    ["unit"] = model.Unit?.Trim()
                };
                break;
            case "dimension":
                _ = decimal.TryParse(model.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var dimensionValue);
                node["$value"] = new JsonObject
                {
                    ["value"] = dimensionValue,
                    ["unit"] = model.Unit?.Trim()
                };
                break;
            default:
                throw new InvalidOperationException("Unsupported primitive type.");
        }
    }

    private static bool TryParseFontWeight(string value, out int fontWeight)
        => int.TryParse(value, NumberStyles.None, CultureInfo.InvariantCulture, out fontWeight) &&
           fontWeight >= 1 &&
           fontWeight <= 1000;

    private static void ValidateFontFamilyValue(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new InvalidOperationException("Please enter a font family.");
        }

        var trimmedValue = value.Trim();
        if (trimmedValue.Length < 2)
        {
            throw new InvalidOperationException("Font family must be at least 2 characters.");
        }

        if (!IsValidFontFamilyValue(trimmedValue))
        {
            throw new InvalidOperationException("Font family contains unsupported characters.");
        }
    }

    private static bool IsValidFontFamilyValue(string value)
        => !string.IsNullOrWhiteSpace(value) &&
           value.Contains('<', StringComparison.Ordinal) is false &&
           value.Contains('>', StringComparison.Ordinal) is false &&
           value.Contains('{', StringComparison.Ordinal) is false &&
           value.Contains('}', StringComparison.Ordinal) is false &&
           value.Contains(';', StringComparison.Ordinal) is false &&
           value.Contains("script", StringComparison.OrdinalIgnoreCase) is false;

    private static void ValidateNumberValue(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new InvalidOperationException("Please enter a number.");
        }

        if (ContainsCssUnit(value))
        {
            throw new InvalidOperationException("Number primitives cannot contain CSS units.");
        }

        if (!IsValidNumberValue(value))
        {
            throw new InvalidOperationException("Value must be a valid number.");
        }
    }

    private static bool IsValidNumberValue(string value)
    {
        var trimmedValue = value.Trim();
        if (string.IsNullOrWhiteSpace(trimmedValue) || ContainsCssUnit(trimmedValue))
        {
            return false;
        }

        return decimal.TryParse(trimmedValue, NumberStyles.Float, CultureInfo.InvariantCulture, out _);
    }

    private static bool ContainsCssUnit(string value)
        => CssUnitRegex().IsMatch(value.Trim());

    private static void ValidateDurationValue(string value, string unit)
    {
        var message = GetDurationValidationMessage(value, unit);
        if (message is not null)
        {
            throw new InvalidOperationException(message);
        }
    }

    private static string? GetDurationValidationMessage(string value, string unit)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return "Please enter a duration value.";
        }

        if (!decimal.TryParse(value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedValue))
        {
            return "Duration must be a valid number.";
        }

        if (parsedValue < 0)
        {
            return "Duration cannot be negative.";
        }

        return unit is "ms" or "s"
            ? null
            : "Duration unit must be ms or s.";
    }

    private static void ValidateDimensionValue(string value, string unit)
    {
        var message = GetDimensionValidationMessage(value, unit);
        if (message is not null)
        {
            throw new InvalidOperationException(message);
        }
    }

    private static string? GetDimensionValidationMessage(string value, string unit)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return "Please enter a dimension value.";
        }

        if (!decimal.TryParse(value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedValue))
        {
            return "Dimension must be a valid number.";
        }

        if (parsedValue != 0 && string.IsNullOrWhiteSpace(unit))
        {
            return "Non-zero dimensions require a unit.";
        }

        return unit is "px" or "rem"
            ? null
            : "Dimension unit must be px or rem.";
    }

    private static string GetPrimitiveEditorValue(JsonObject token)
        => GetString(token, "$type") switch
        {
            "duration" => GetDurationParts(token["$value"])?.Value.ToString(CultureInfo.InvariantCulture) ?? string.Empty,
            "dimension" => GetDimensionParts(token["$value"])?.Value.ToString(CultureInfo.InvariantCulture) ?? string.Empty,
            _ => GetTokenValueString(token["$value"])
        };

    private static string? GetPrimitiveUnit(JsonObject token)
        => GetString(token, "$type") switch
        {
            "duration" => GetDurationParts(token["$value"])?.Unit,
            "dimension" => GetDimensionParts(token["$value"])?.Unit,
            _ => null
        };

    private static string GetResolvedTokenValueString(JsonObject token)
    {
        return GetString(token, "$type") switch
        {
            "duration" => BuildStructuredUnitValueString(GetDurationParts(token["$value"])),
            "dimension" => BuildStructuredUnitValueString(GetDimensionParts(token["$value"])),
            _ => GetTokenValueString(token["$value"])
        };
    }

    private static (decimal Value, string Unit)? GetDurationParts(JsonNode? valueNode)
    {
        if (valueNode is not JsonObject valueObject)
        {
            return null;
        }

        var unit = valueObject["unit"]?.GetValue<string>() ?? string.Empty;
        var value = valueObject["value"];
        if (value is null)
        {
            return null;
        }

        var numericValue = GetTokenValueString(value);
        return decimal.TryParse(numericValue, NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedValue)
            ? (parsedValue, unit)
            : null;
    }

    private static (decimal Value, string Unit)? GetDimensionParts(JsonNode? valueNode)
    {
        if (valueNode is not JsonObject valueObject)
        {
            return null;
        }

        var unit = valueObject["unit"]?.GetValue<string>() ?? string.Empty;
        var value = valueObject["value"];
        if (value is null)
        {
            return null;
        }

        var numericValue = GetTokenValueString(value);
        return decimal.TryParse(numericValue, NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedValue)
            ? (parsedValue, unit)
            : null;
    }

    private static string BuildStructuredUnitValueString((decimal Value, string Unit)? value)
        => value is null
            ? string.Empty
            : $"{value.Value.Value.ToString(CultureInfo.InvariantCulture)}{value.Value.Unit}";

    private static string GetTokenValueString(JsonNode? valueNode)
    {
        if (valueNode is null)
        {
            return string.Empty;
        }

        if (valueNode is JsonValue jsonValue)
        {
            if (jsonValue.TryGetValue<string>(out var stringValue))
            {
                return stringValue;
            }

            if (jsonValue.TryGetValue<int>(out var intValue))
            {
                return intValue.ToString(CultureInfo.InvariantCulture);
            }

            if (jsonValue.TryGetValue<long>(out var longValue))
            {
                return longValue.ToString(CultureInfo.InvariantCulture);
            }

            if (jsonValue.TryGetValue<decimal>(out var decimalValue))
            {
                return decimalValue.ToString(CultureInfo.InvariantCulture);
            }

            if (jsonValue.TryGetValue<double>(out var doubleValue))
            {
                return doubleValue.ToString(CultureInfo.InvariantCulture);
            }

            if (jsonValue.TryGetValue<bool>(out var boolValue))
            {
                return boolValue ? "true" : "false";
            }
        }

        return valueNode.ToJsonString();
    }

    private static void ReplaceReferenceStrings(JsonObject root, string oldReference, string newReference)
    {
        ReplaceNode(root, oldReference, newReference);

        static void ReplaceNode(JsonNode? node, string oldReferenceValue, string newReferenceValue)
        {
            switch (node)
            {
                case JsonObject obj:
                    foreach (var property in obj.ToList())
                    {
                        if (property.Value is JsonValue valueNode &&
                            valueNode.TryGetValue<string>(out var stringValue) &&
                            string.Equals(stringValue, oldReferenceValue, StringComparison.Ordinal))
                        {
                            obj[property.Key] = newReferenceValue;
                            continue;
                        }

                        ReplaceNode(property.Value, oldReferenceValue, newReferenceValue);
                    }
                    break;
                case JsonArray array:
                    for (var index = 0; index < array.Count; index++)
                    {
                        if (array[index] is JsonValue valueNode &&
                            valueNode.TryGetValue<string>(out var stringValue) &&
                            string.Equals(stringValue, oldReferenceValue, StringComparison.Ordinal))
                        {
                            array[index] = newReferenceValue;
                            continue;
                        }

                        ReplaceNode(array[index], oldReferenceValue, newReferenceValue);
                    }
                    break;
            }
        }
    }

    private static string GetFriendlyNameFromPath(string path)
        => string.Join(' ', GetDisplaySegments(path).Select(GetFriendlySegment));

    private static string GetFriendlyLabelFromPath(string path)
        => string.Join(' ', GetDisplaySegments(path).Select(GetFriendlySegment));

    private static string GetLabel(JsonObject token, string tokenPath)
        => token["$extensions"]?["themeWorkbench"]?["label"]?.GetValue<string>()
            ?? GetFriendlyLabelFromPath(tokenPath);

    private static string GetTokenId(JsonObject token, string tokenPath)
        => token["$extensions"]?["themeWorkbench"]?["id"]?.GetValue<string>()
            ?? $"primitive:{tokenPath}";

    private static bool IsTokenOfType(JsonObject token, string type)
        => string.Equals(GetString(token, "$type"), type, StringComparison.Ordinal);

    private static string GetString(JsonObject token, string propertyName)
        => token[propertyName]?.GetValue<string>() ?? string.Empty;

    private static string? GetOptionalString(JsonObject token, string propertyName)
        => token[propertyName]?.GetValue<string>();

    private static IEnumerable<string> GetDisplaySegments(string path)
    {
        var segments = path.Split('.', StringSplitOptions.RemoveEmptyEntries);
        return segments.Length > 1 ? segments.Skip(1) : segments;
    }

    private static string GetFriendlySegment(string segment)
        => string.Join(
            ' ',
            SplitPathRegex()
                .Replace(segment, " $1")
                .Trim()
                .Replace("-", " ")
                .Split(' ', StringSplitOptions.RemoveEmptyEntries)
                .Select(value => char.IsDigit(value[0])
                    ? value
                    : char.ToUpperInvariant(value[0]) + value[1..]));

    [GeneratedRegex("^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")]
    private static partial Regex ColorValueRegex();

    [GeneratedRegex("\\{([^}]+)\\}")]
    private static partial Regex ReferenceRegex();

    [GeneratedRegex("([A-Z])")]
    private static partial Regex SplitPathRegex();

    [GeneratedRegex("[a-z0-9]+")]
    private static partial Regex PathSegmentRegex();

    [GeneratedRegex("^[a-z0-9-]+$")]
    private static partial Regex AliasCharactersRegex();

    [GeneratedRegex("[^a-z0-9]+")]
    private static partial Regex InvalidAliasCharactersRegex();

    [GeneratedRegex("-+")]
    private static partial Regex SeparatorRegex();

    [GeneratedRegex("(px|rem|em|%|vh|vw|ms|s)\\s*$", RegexOptions.IgnoreCase)]
    private static partial Regex CssUnitRegex();

    private sealed record LogicalTokenEntry(string Path, JsonObject Token, LogicalTokenKind Kind);

    private enum LogicalTokenKind
    {
        Primitive,
        Semantic,
        Component
    }
}

public sealed class DuplicatePrimitiveAliasException : InvalidOperationException
{
    public DuplicatePrimitiveAliasException(string alias)
        : base($"A primitive with the alias \"{alias}\" already exists.")
    {
        Alias = alias;
    }

    public string Alias { get; }
}
