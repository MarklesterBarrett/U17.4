using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using System.Globalization;
using Site17._4.ThemeWorkbench.Models;

namespace Site17._4.ThemeWorkbench.Services;

public sealed partial class DesignTokenBuildService
{
    public const string TokenNotFoundMessage = "This token could not be found.";

    private const string ColorPrefix = "color.";
    private const string FontWeightPrefix = "font-weight.";
    private const string FontFamilyPrefix = "font-family.";
    private const string NumberPrefix = "number.";
    private const string DurationPrefix = "duration.";
    private const string DimensionPrefix = "dimension.";
    private const string ShadowPrefix = "shadow.";
    private const string BorderPrefix = "border.";
    private const string TypographyPrefix = "typography.";
    private static readonly string[] EditablePrimitiveTypes =
    [
        "color",
        "fontWeight",
        "fontFamily",
        "number",
        "duration",
        "dimension",
        "shadow",
        "border",
        "typography"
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
        var orderedLogicalTokens = OrderLogicalTokens(logicalTokens, document.TokenOrder);
        var graph = BuildDependencyGraph(logicalTokens);
        var reverseGraph = BuildReverseDependencyGraph(graph);
        var resolvedTokens = ResolveAllTokens(logicalTokens, graph);
        var validationMessages = Validate(logicalTokens, resolvedTokens.Errors);
        var publishedCss = ReadPublishedCss();

        var foundationPrimitives = orderedLogicalTokens
            .Where(x => x.Kind == LogicalTokenKind.Primitive && IsFoundationPrimitive(x.Path, x.Token))
            .Select(x => BuildTokenListItem(x.Path, x.Token, reverseGraph, resolvedTokens.Values))
            .ToList();

        var semanticTokens = orderedLogicalTokens
            .Where(x => x.Kind == LogicalTokenKind.Semantic)
            .Select(x => new SemanticTokenItem
            {
                Id = GetSemanticTokenId(x.Token, x.Path),
                Type = GetString(x.Token, "$type"),
                Label = GetLabel(x.Token, x.Path),
                Path = x.Path,
                Value = GetTokenValueString(x.Token["$value"]),
                ResolvedValue = resolvedTokens.Values.GetValueOrDefault(x.Path, string.Empty),
                UsageCount = reverseGraph.GetValueOrDefault(x.Path, []).Count,
                Dependencies = graph.GetValueOrDefault(x.Path, [])
            })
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
            TokenOrder = orderedLogicalTokens.Select(x => x.Path).ToList(),
            TokenJson = document.Json.ToJsonString(JsonSerializerOptions),
            DraftCss = _cssGenerator.Generate(BuildCssModel(activeThemeKey, logicalTokens, resolvedTokens.Values)),
            PublishedCss = publishedCss,
            DependencyGraph = graph.ToDictionary(x => x.Key, x => (IReadOnlyList<string>)x.Value),
            ValidationMessages = validationMessages
        };
    }

    public DeleteTokenResult CanDeleteFoundationPrimitive(
        DesignTokenDocument document,
        string tokenPath,
        string? tokenId = null)
        => CanDeleteToken(document, CreateDeleteLookup(tokenPath, tokenId), LogicalTokenKind.Primitive);

    public DeleteTokenResult CanDeleteSemanticToken(
        DesignTokenDocument document,
        string tokenPath,
        string? tokenId = null)
        => CanDeleteToken(document, CreateDeleteLookup(tokenPath, tokenId), LogicalTokenKind.Semantic);

    public void UpsertFoundationPrimitive(DesignTokenDocument document, TokenEditorModel model)
    {
        ValidateFoundationPrimitiveEditor(model);

        var workingJson = (JsonObject)document.Json.DeepClone();
        DesignTokenDocumentNormalizer.Normalize(workingJson);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(workingJson);
        var existingLogicalTokens = BuildLogicalTokens(workingJson, activeThemeKey);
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
        document.TokenOrder = SyncTokenOrderAfterUpsert(
            document.TokenOrder,
            existingLogicalTokens,
            BuildLogicalTokens(workingJson, activeThemeKey),
            tokenPath,
            originalPath);
    }

    public void UpsertSemanticToken(DesignTokenDocument document, SemanticTokenEditorModel model)
    {
        ValidateSemanticTokenEditor(model);

        var workingJson = (JsonObject)document.Json.DeepClone();
        DesignTokenDocumentNormalizer.Normalize(workingJson);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(workingJson);
        var existingLogicalTokens = BuildLogicalTokens(workingJson, activeThemeKey);
        var tokenPath = ResolveSemanticPath(workingJson, model, activeThemeKey);
        var originalPath = model.OriginalPath?.Trim();
        var isRename = !string.IsNullOrWhiteSpace(originalPath) &&
            !string.Equals(originalPath, tokenPath, StringComparison.Ordinal);

        if (isRename)
        {
            RenameSemanticToken(workingJson, model, activeThemeKey, originalPath!, tokenPath);
        }
        else
        {
            UpsertSemanticTokenNode(workingJson, model, activeThemeKey, tokenPath);
        }

        ValidateDocumentOrThrow(workingJson);
        document.Json = workingJson;
        document.TokenOrder = SyncTokenOrderAfterUpsert(
            document.TokenOrder,
            existingLogicalTokens,
            BuildLogicalTokens(workingJson, activeThemeKey),
            tokenPath,
            originalPath);
    }

    public void DeleteFoundationPrimitive(
        DesignTokenDocument document,
        string tokenPath,
        string? tokenId = null)
        => DeleteToken(document, CreateDeleteLookup(tokenPath, tokenId), LogicalTokenKind.Primitive);

    public void DeleteSemanticToken(
        DesignTokenDocument document,
        string tokenPath,
        string? tokenId = null)
        => DeleteToken(document, CreateDeleteLookup(tokenPath, tokenId), LogicalTokenKind.Semantic);

    public void ReorderTokens(DesignTokenDocument document, IReadOnlyList<string> orderedPaths)
    {
        DesignTokenDocumentNormalizer.Normalize(document.Json);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(document.Json);
        var logicalTokens = BuildLogicalTokens(document.Json, activeThemeKey);
        var currentPaths = logicalTokens.Select(x => x.Path).ToList();
        var requestedPaths = (orderedPaths ?? [])
            .Where(path => !string.IsNullOrWhiteSpace(path))
            .Select(path => path.Trim())
            .ToList();

        if (requestedPaths.Count != currentPaths.Count)
        {
            throw new InvalidOperationException("Reorder request must include every token path.");
        }

        var requestedSet = new HashSet<string>(requestedPaths, StringComparer.Ordinal);
        if (requestedSet.Count != currentPaths.Count ||
            currentPaths.Any(path => !requestedSet.Contains(path)))
        {
            throw new InvalidOperationException("Reorder request does not match the current token set.");
        }

        document.TokenOrder = requestedPaths;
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

    private DeleteTokenResult CanDeleteToken(
        DesignTokenDocument document,
        DeleteTokenLookup lookup,
        LogicalTokenKind kind)
    {
        DesignTokenDocumentNormalizer.Normalize(document.Json);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(document.Json);
        var token = ResolveDeleteToken(document.Json, lookup, activeThemeKey, kind);
        if (token is null)
        {
            return new DeleteTokenResult
            {
                CanDelete = false,
                TokenPath = lookup.TokenPath,
                Message = TokenNotFoundMessage
            };
        }

        var graph = BuildDependencyGraph(document.Json);
        var reverseGraph = BuildReverseDependencyGraph(graph);
        var dependents = reverseGraph.GetValueOrDefault(token.Path, []);
        var label = GetLabel(token.Token, token.Path);

        if (dependents.Count > 0)
        {
            return new DeleteTokenResult
            {
                CanDelete = false,
                TokenPath = token.Path,
                Label = label,
                Dependents = dependents.Select(GetFriendlyLabelFromPath).ToList(),
                Message = $"Cannot delete {label}."
            };
        }

        return new DeleteTokenResult
        {
            CanDelete = true,
            TokenPath = token.Path,
            Label = label,
            Dependents = []
        };
    }

    private void DeleteToken(
        DesignTokenDocument document,
        DeleteTokenLookup lookup,
        LogicalTokenKind kind)
    {
        DesignTokenDocumentNormalizer.Normalize(document.Json);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(document.Json);
        var token = ResolveDeleteToken(document.Json, lookup, activeThemeKey, kind);
        var deleteCheck = CanDeleteToken(document, lookup, kind);
        if (!deleteCheck.CanDelete)
        {
            throw new InvalidOperationException(deleteCheck.Message);
        }

        if (token is null)
        {
            throw new InvalidOperationException(TokenNotFoundMessage);
        }

        if (kind == LogicalTokenKind.Semantic)
        {
            RemoveLogicalToken(document.Json, token.Path, activeThemeKey);
        }
        else
        {
            RemoveToken(document.Json, token.Path);
        }

        document.TokenOrder = RemoveTokenPathFromOrder(document.TokenOrder, token.Path);
    }

    public void SyncTokenOrder(DesignTokenDocument document)
    {
        DesignTokenDocumentNormalizer.Normalize(document.Json);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(document.Json);
        document.TokenOrder = GetNormalizedTokenOrder(document.TokenOrder, BuildLogicalTokens(document.Json, activeThemeKey));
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
        ValidatePrimitiveValue(model);
    }

    private static void ValidateSemanticTokenEditor(SemanticTokenEditorModel model)
    {
        EnsureSupportedPrimitiveType(model.Type);

        if (string.IsNullOrWhiteSpace(model.Label))
        {
            throw new InvalidOperationException("Semantic name is required.");
        }

        ValidateSemanticAlias(BuildSemanticAlias(model.Label));

        if (string.IsNullOrWhiteSpace(model.SourcePath))
        {
            throw new InvalidOperationException("Select a value token.");
        }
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
            Value = GetPrimitiveListValue(path, token, resolvedTokens),
            Unit = GetPrimitiveUnit(token),
            Shadow = GetShadowValue(token["$value"]),
            Border = GetBorderValue(token["$value"]),
            Typography = GetTypographyValue(token["$value"]),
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

        return tokens;
    }

    private static IReadOnlyList<LogicalTokenEntry> OrderLogicalTokens(
        IReadOnlyList<LogicalTokenEntry> logicalTokens,
        IReadOnlyList<string>? tokenOrder)
    {
        var orderMap = (tokenOrder ?? [])
            .Select((path, index) => new { path, index })
            .ToDictionary(x => x.path, x => x.index, StringComparer.Ordinal);

        return logicalTokens
            .Select((token, index) => new
            {
                Token = token,
                Order = orderMap.GetValueOrDefault(token.Path, int.MaxValue),
                FallbackIndex = index
            })
            .OrderBy(x => x.Order)
            .ThenBy(x => x.FallbackIndex)
            .Select(x => x.Token)
            .ToList();
    }

    private static DesignTokenCssModel BuildCssModel(
        string activeThemeKey,
        IReadOnlyList<LogicalTokenEntry> logicalTokens,
        IReadOnlyDictionary<string, string> resolvedTokens)
    {
        var primitives = logicalTokens
            .Where(x => x.Kind == LogicalTokenKind.Primitive)
            .SelectMany(x => ExpandPrimitiveCssModels(x, resolvedTokens))
            .ToList();

        var semanticTokens = logicalTokens
            .Where(x => x.Kind == LogicalTokenKind.Semantic)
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
            }
        };
    }

    private static IReadOnlyList<CssTokenModel> ExpandPrimitiveCssModels(
        LogicalTokenEntry entry,
        IReadOnlyDictionary<string, string> resolvedTokens)
    {
        if (!string.Equals(GetString(entry.Token, "$type"), "typography", StringComparison.Ordinal))
        {
            return
            [
                new CssTokenModel(
                    entry.Path,
                    GetTokenValueString(entry.Token["$value"]),
                    resolvedTokens.GetValueOrDefault(entry.Path, string.Empty))
            ];
        }

        var typography = GetTypographyValue(entry.Token["$value"]);
        if (typography is null)
        {
            return
            [
                new CssTokenModel(
                    entry.Path,
                    GetTokenValueString(entry.Token["$value"]),
                    resolvedTokens.GetValueOrDefault(entry.Path, string.Empty))
            ];
        }

        var resolvedFontFamily = ResolveTypographyFontFamilyValue(typography.FontFamily, resolvedTokens);
        var resolvedFontWeight = ResolveTypographyWeight(typography.FontWeight, resolvedTokens);
        var shorthand = resolvedTokens.GetValueOrDefault(entry.Path, string.Empty);

        return
        [
            new CssTokenModel($"{entry.Path}.font-family", resolvedFontFamily, resolvedFontFamily),
            new CssTokenModel($"{entry.Path}.font-size", FormatStructuredLength(typography.FontSize), FormatStructuredLength(typography.FontSize)),
            new CssTokenModel($"{entry.Path}.font-style", typography.FontStyle, typography.FontStyle),
            new CssTokenModel($"{entry.Path}.font-weight", resolvedFontWeight, resolvedFontWeight),
            new CssTokenModel($"{entry.Path}.letter-spacing", FormatStructuredLength(typography.LetterSpacing, includeZeroUnit: true), FormatStructuredLength(typography.LetterSpacing, includeZeroUnit: true)),
            new CssTokenModel($"{entry.Path}.line-height", typography.LineHeight, typography.LineHeight),
            new CssTokenModel($"{entry.Path}.text-transform", typography.TextTransform, typography.TextTransform),
            new CssTokenModel(entry.Path, shorthand, shorthand)
        ];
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
        var tokenMap = tokens.ToDictionary(x => x.Path, x => x.Token, StringComparer.Ordinal);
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
                if (references.Count != 1)
                {
                    messages.Add($"Semantic token '{entry.Path}' must reference exactly one compatible token.");
                }
                else if (references.Any(reference =>
                             !tokenKinds.TryGetValue(reference, out var referenceKind) ||
                             (referenceKind != LogicalTokenKind.Primitive && referenceKind != LogicalTokenKind.Semantic)))
                {
                    messages.Add($"Semantic token '{entry.Path}' can only reference primitive or semantic tokens.");
                }
                else if (references.Any(reference =>
                             !tokenMap.TryGetValue(reference, out var referenceToken) ||
                             !string.Equals(GetString(referenceToken, "$type"), type, StringComparison.Ordinal)))
                {
                    messages.Add($"Semantic token '{entry.Path}' must reference a token of the same type.");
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

            if (type == "shadow")
            {
                var shadowValue = GetShadowValue(entry.Token["$value"]);
                if (shadowValue is null)
                {
                    messages.Add($"Invalid shadow value at '{entry.Path}'.");
                }
                else
                {
                    foreach (var message in GetShadowValidationMessages(shadowValue))
                    {
                        messages.Add($"{message} At '{entry.Path}'.");
                    }
                }
            }

            if (type == "border")
            {
                var borderValue = GetBorderValue(entry.Token["$value"]);
                if (borderValue is null)
                {
                    messages.Add($"Invalid border value at '{entry.Path}'.");
                }
                else
                {
                    foreach (var message in GetBorderValidationMessages(borderValue, tokenMap))
                    {
                        messages.Add($"{message} At '{entry.Path}'.");
                    }
                }
            }

            if (type == "typography")
            {
                var typographyValue = GetTypographyValue(entry.Token["$value"]);
                if (typographyValue is null)
                {
                    messages.Add($"Invalid typography value at '{entry.Path}'.");
                }
                else
                {
                    foreach (var message in GetTypographyValidationMessages(typographyValue, tokenMap))
                    {
                        messages.Add($"{message} At '{entry.Path}'.");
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

    private static JsonObject? FindLogicalToken(JsonObject root, string tokenPath, string activeThemeKey)
    {
        foreach (var token in BuildLogicalTokens(root, activeThemeKey))
        {
            if (token.Path.Equals(tokenPath, StringComparison.Ordinal))
            {
                return token.Token;
            }
        }

        return null;
    }

    private static DeleteTokenLookup CreateDeleteLookup(string tokenPath, string? tokenId)
        => new(
            string.IsNullOrWhiteSpace(tokenId) ? null : tokenId.Trim(),
            tokenPath?.Trim() ?? string.Empty);

    private static LogicalTokenEntry? ResolveDeleteToken(
        JsonObject root,
        DeleteTokenLookup lookup,
        string activeThemeKey,
        LogicalTokenKind expectedKind)
    {
        var candidates = BuildLogicalTokens(root, activeThemeKey)
            .Where(x => x.Kind == expectedKind)
            .ToList();

        if (!string.IsNullOrWhiteSpace(lookup.TokenId))
        {
            var matchedById = candidates.FirstOrDefault(x =>
                string.Equals(GetDeleteTokenId(x.Token, x.Path, x.Kind), lookup.TokenId, StringComparison.Ordinal));
            if (matchedById is not null)
            {
                return matchedById;
            }
        }

        if (string.IsNullOrWhiteSpace(lookup.TokenPath))
        {
            return null;
        }

        return candidates.FirstOrDefault(x => x.Path.Equals(lookup.TokenPath, StringComparison.Ordinal));
    }

    private static JsonObject EnsureLogicalTokenPath(JsonObject root, string tokenPath, string activeThemeKey)
    {
        var (container, relativePath) = ResolveLogicalTokenContainer(root, tokenPath, activeThemeKey);
        return EnsureTokenPath(container, relativePath);
    }

    private static void RemoveLogicalToken(JsonObject root, string tokenPath, string activeThemeKey)
    {
        var (container, relativePath) = ResolveLogicalTokenContainer(root, tokenPath, activeThemeKey);
        RemoveToken(container, relativePath);
    }

    private static bool LogicalPathExists(JsonObject root, string tokenPath, string activeThemeKey, string? ignoredPath = null)
        => BuildLogicalTokens(root, activeThemeKey).Any(x =>
            string.Equals(x.Path, tokenPath, StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(x.Path, ignoredPath, StringComparison.OrdinalIgnoreCase));

    private static (JsonObject Container, string RelativePath) ResolveLogicalTokenContainer(
        JsonObject root,
        string tokenPath,
        string activeThemeKey)
    {
        return (DesignTokenDocumentNormalizer.GetThemeSemanticRoot(root, activeThemeKey), tokenPath);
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

        if (value is JsonObject valueObject)
        {
            return valueObject.SelectMany(property => ExtractReferences(property.Value));
        }

        if (value is JsonArray valueArray)
        {
            return valueArray.SelectMany(ExtractReferences);
        }

        return [];
    }

    private static IEnumerable<string> ExtractReferences(string value)
        => ReferenceRegex().Matches(value).Select(x => x.Groups[1].Value);

    private static void EnsureSemanticPath(string tokenPath)
    {
        if (string.IsNullOrWhiteSpace(tokenPath))
        {
            throw new InvalidOperationException("Semantic token path is required.");
        }
    }

    private static void ValidateSemanticSource(
        JsonObject root,
        string sourcePath,
        string expectedType,
        string activeThemeKey,
        string tokenPath,
        string? existingPath)
    {
        if (string.Equals(sourcePath, tokenPath, StringComparison.Ordinal))
        {
            throw new InvalidOperationException("Semantic tokens cannot reference themselves.");
        }

        var sourceToken = FindLogicalToken(root, sourcePath, activeThemeKey);
        if (sourceToken is null)
        {
            throw new InvalidOperationException("Selected value token was not found.");
        }

        var sourceType = GetString(sourceToken, "$type");
        if (!string.Equals(sourceType, expectedType, StringComparison.Ordinal))
        {
            throw new InvalidOperationException("Selected value token does not match the semantic type.");
        }

        var sourceEntry = BuildLogicalTokens(root, activeThemeKey)
            .FirstOrDefault(x => x.Path.Equals(sourcePath, StringComparison.Ordinal));
        var sourceKind = sourceEntry is null ? LogicalTokenKind.Primitive : sourceEntry.Kind;

        if (!string.IsNullOrWhiteSpace(existingPath) && string.Equals(existingPath, sourcePath, StringComparison.Ordinal))
        {
            return;
        }
    }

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

    private static string ResolveSemanticPath(JsonObject root, SemanticTokenEditorModel model, string activeThemeKey)
    {
        var existingPath = model.OriginalPath?.Trim();
        var tokenPath = BuildSemanticPathFromLabel(model.Label);
        var sourcePath = model.SourcePath.Trim();

        EnsureSemanticPath(tokenPath);
        if (!string.IsNullOrWhiteSpace(existingPath))
        {
            var existingNode = FindLogicalToken(root, existingPath, activeThemeKey);
            if (existingNode is null)
            {
                throw new InvalidOperationException($"Semantic token {existingPath} was not found.");
            }

            if (!string.Equals(GetString(existingNode, "$type"), model.Type, StringComparison.Ordinal))
            {
                throw new InvalidOperationException("Semantic token type cannot be changed.");
            }
        }

        if (LogicalPathExists(root, tokenPath, activeThemeKey, existingPath))
        {
            throw new InvalidOperationException($"A semantic token with the alias \"{GetAliasFromPath(tokenPath)}\" already exists.");
        }

        ValidateSemanticSource(root, sourcePath, model.Type, activeThemeKey, tokenPath, existingPath);
        return tokenPath;
    }

    private static string ResolvePrimitiveId(TokenEditorModel model, string tokenPath)
        => !string.IsNullOrWhiteSpace(model.Id)
            ? model.Id.Trim()
            : $"primitive:{tokenPath}";

    private static string ResolveSemanticId(SemanticTokenEditorModel model, string tokenPath)
        => !string.IsNullOrWhiteSpace(model.Id)
            ? model.Id.Trim()
            : $"semantic:{tokenPath}";

    private static string BuildPrimitivePathFromLabel(string label, string type)
    {
        var alias = BuildPrimitiveAlias(label);
        ValidatePrimitiveAlias(alias);
        return $"{GetPrimitivePrefix(type)}{alias}";
    }

    private static string BuildSemanticPathFromLabel(string label)
    {
        var alias = BuildSemanticAlias(label);
        ValidateSemanticAlias(alias);
        return alias;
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

    private static void ValidateSemanticAlias(string alias)
    {
        if (alias.Length < 2)
        {
            throw new InvalidOperationException("Semantic alias must be at least 2 characters.");
        }

        var segments = alias.Split('.', StringSplitOptions.RemoveEmptyEntries);
        if (segments.Length == 0)
        {
            throw new InvalidOperationException("Semantic alias is invalid.");
        }

        foreach (var segment in segments)
        {
            if (segment.Length < 2)
            {
                throw new InvalidOperationException("Each semantic segment must be at least 2 characters.");
            }

            if (!char.IsLetter(segment[0]))
            {
                throw new InvalidOperationException("Each semantic segment must start with a letter.");
            }

            if (!PathSegmentRegex().IsMatch(segment))
            {
                throw new InvalidOperationException("Semantic aliases can only use lowercase letters, numbers, hyphens and dots.");
            }

            if (!char.IsLetterOrDigit(segment[^1]))
            {
                throw new InvalidOperationException("Each semantic segment must end with a letter or number.");
            }
        }
    }

    private static string BuildPrimitiveAlias(string label)
        => SeparatorRegex()
            .Replace(InvalidAliasCharactersRegex().Replace(label.Trim().ToLowerInvariant(), "-"), "-")
            .Trim('-');

    private static string BuildSemanticAlias(string label)
    {
        var segments = SemanticInvalidAliasCharactersRegex()
            .Replace(label.Trim().ToLowerInvariant(), ".")
            .Split('.', StringSplitOptions.RemoveEmptyEntries)
            .Select(segment => segment.Trim())
            .Where(segment => !string.IsNullOrWhiteSpace(segment))
            .ToList();

        return string.Join('.', segments);
    }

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

    // Semantic token rename follows the same atomic migration rule as primitives so
    // every downstream reference updates with the path change or the document is left untouched.
    private static void RenameSemanticToken(
        JsonObject root,
        SemanticTokenEditorModel model,
        string activeThemeKey,
        string originalPath,
        string newPath)
    {
        var existingNode = FindLogicalToken(root, originalPath, activeThemeKey) ??
            throw new InvalidOperationException($"Semantic token {originalPath} was not found.");
        var replacementNode = (JsonObject)existingNode.DeepClone();

        replacementNode["$type"] = model.Type;
        replacementNode["$value"] = $"{{{model.SourcePath.Trim()}}}";
        replacementNode["$extensions"] ??= new JsonObject();
        replacementNode["$extensions"]!["themeWorkbench"] = new JsonObject
        {
            ["id"] = ResolveSemanticId(model, newPath),
            ["label"] = model.Label.Trim()
        };

        RemoveLogicalToken(root, originalPath, activeThemeKey);
        var targetNode = EnsureLogicalTokenPath(root, newPath, activeThemeKey);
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

    private static void UpsertSemanticTokenNode(
        JsonObject root,
        SemanticTokenEditorModel model,
        string activeThemeKey,
        string tokenPath)
    {
        var semanticNode = EnsureLogicalTokenPath(root, tokenPath, activeThemeKey);
        semanticNode["$type"] = model.Type;
        semanticNode["$value"] = $"{{{model.SourcePath.Trim()}}}";
        semanticNode["$extensions"] ??= new JsonObject();
        semanticNode["$extensions"]!["themeWorkbench"] = new JsonObject
        {
            ["id"] = ResolveSemanticId(model, tokenPath),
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
            "shadow" => ShadowPrefix,
            "border" => BorderPrefix,
            "typography" => TypographyPrefix,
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
            "shadow" => path.StartsWith(ShadowPrefix, StringComparison.Ordinal),
            "border" => path.StartsWith(BorderPrefix, StringComparison.Ordinal),
            "typography" => path.StartsWith(TypographyPrefix, StringComparison.Ordinal),
            _ => false
        };
    }

    private static void ValidatePrimitiveValue(TokenEditorModel model)
    {
        var value = model.Value.Trim();
        var unit = model.Unit?.Trim();

        switch (model.Type)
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
            case "shadow":
                ValidateShadowValue(model.Shadow);
                break;
            case "border":
                ValidateBorderValue(model.Border);
                break;
            case "typography":
                ValidateTypographyValue(model.Typography);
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
            case "shadow":
                node["$value"] = BuildShadowJsonValue(model.Shadow);
                break;
            case "border":
                node["$value"] = BuildBorderJsonValue(model.Border);
                break;
            case "typography":
                node["$value"] = BuildTypographyJsonValue(model.Typography);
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

    private static void ValidateShadowValue(ShadowValueModel? shadow)
    {
        var messages = GetShadowValidationMessages(shadow);
        if (messages.Count > 0)
        {
            throw new InvalidOperationException(messages[0]);
        }
    }

    private static IReadOnlyList<string> GetShadowValidationMessages(ShadowValueModel? shadow)
    {
        var messages = new List<string>();
        if (shadow is null)
        {
            messages.Add("Offset X must be a valid number.");
            messages.Add("Offset Y must be a valid number.");
            messages.Add("Blur must be zero or greater.");
            messages.Add("Spread must be a valid number.");
            messages.Add("Shadow colour is required.");
            return messages;
        }

        ValidateShadowAxis(shadow.OffsetX, "Offset X must be a valid number.", allowNegative: true, messages);
        ValidateShadowAxis(shadow.OffsetY, "Offset Y must be a valid number.", allowNegative: true, messages);
        ValidateShadowAxis(shadow.Blur, "Blur must be zero or greater.", allowNegative: false, messages);
        ValidateShadowAxis(shadow.Spread, "Spread must be a valid number.", allowNegative: true, messages);

        if (string.IsNullOrWhiteSpace(shadow.Color) || !ColorValueRegex().IsMatch(shadow.Color.Trim()))
        {
            messages.Add("Shadow colour is required.");
        }

        return messages;
    }

    private static void ValidateShadowAxis(
        StructuredValueWithUnitModel? value,
        string numberMessage,
        bool allowNegative,
        ICollection<string> messages)
    {
        if (value is null || string.IsNullOrWhiteSpace(value.Value))
        {
            messages.Add(numberMessage);
            return;
        }

        if (!decimal.TryParse(value.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedValue))
        {
            messages.Add(numberMessage);
            return;
        }

        if (!allowNegative && parsedValue < 0)
        {
            messages.Add(numberMessage);
        }

        if (!IsValidShadowUnit(value.Unit))
        {
            messages.Add("Shadow unit must be px or rem.");
        }
    }

    private static bool IsValidShadowUnit(string? unit)
        => unit is "px" or "rem";

    private static void ValidateBorderValue(BorderValueModel? border)
    {
        var messages = GetBorderValidationMessages(border, null);
        if (messages.Count > 0)
        {
            throw new InvalidOperationException(messages[0]);
        }
    }

    private static IReadOnlyList<string> GetBorderValidationMessages(
        BorderValueModel? border,
        IReadOnlyDictionary<string, JsonObject>? tokenMap)
    {
        var messages = new List<string>();
        if (border is null)
        {
            messages.Add("Border width must be a valid positive number.");
            messages.Add("Border style is invalid.");
            messages.Add("Border colour is required.");
            return messages;
        }

        if (border.Width is null ||
            !decimal.TryParse(border.Width.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var borderWidth) ||
            borderWidth <= 0)
        {
            messages.Add("Border width must be a valid positive number.");
        }

        if (border.Width is null || !IsValidBorderWidthUnit(border.Width.Unit))
        {
            messages.Add("Border width unit must be px or rem.");
        }

        if (!IsAllowedBorderStyle(border.Style))
        {
            messages.Add("Border style is invalid.");
        }

        if (string.IsNullOrWhiteSpace(border.Color))
        {
            messages.Add("Border colour is required.");
            return messages;
        }

        var trimmedColor = border.Color.Trim();
        if (IsReferenceString(trimmedColor))
        {
            if (tokenMap is not null)
            {
                var referencePath = ExtractReferencePath(trimmedColor);
                if (!string.IsNullOrWhiteSpace(referencePath) &&
                    (!tokenMap.TryGetValue(referencePath, out var referenceToken) ||
                     !string.Equals(GetString(referenceToken, "$type"), "color", StringComparison.Ordinal)))
                {
                    messages.Add("Border colour reference must target a color token.");
                }
            }

            return messages;
        }

        if (!ColorValueRegex().IsMatch(trimmedColor))
        {
            messages.Add("Border colour must be a hex value or token reference.");
        }

        return messages;
    }

    private static bool IsValidBorderWidthUnit(string? unit)
        => unit is "px" or "rem";

    private static bool IsAllowedBorderStyle(string? style)
        => style is "solid" or "dashed" or "dotted" or "double" or "none";

    private static bool IsReferenceString(string value)
        => value.StartsWith('{') && value.EndsWith('}') && ExtractReferences(value).Count() == 1;

    private static string ExtractReferencePath(string value)
        => ReferenceRegex().Match(value).Groups[1].Value;

    private static string GetPrimitiveListValue(
        string path,
        JsonObject token,
        IReadOnlyDictionary<string, string> resolvedTokens)
    {
        var type = GetString(token, "$type");
        if (type == "typography")
        {
            return BuildTypographyDisplayValue(GetTypographyValue(token["$value"]), resolvedTokens);
        }

        return GetPrimitiveEditorValue(token);
    }

    private static void ValidateTypographyValue(TypographyValueModel? typography)
    {
        var messages = GetTypographyValidationMessages(typography, null);
        if (messages.Count > 0)
        {
            throw new InvalidOperationException(messages[0]);
        }
    }

    private static IReadOnlyList<string> GetTypographyValidationMessages(
        TypographyValueModel? typography,
        IReadOnlyDictionary<string, JsonObject>? tokenMap)
    {
        var messages = new List<string>();
        if (typography is null)
        {
            messages.Add("Font family is required.");
            return messages;
        }

        if (string.IsNullOrWhiteSpace(typography.FontFamily))
        {
            messages.Add("Font family is required.");
        }
        else if (IsReferenceString(typography.FontFamily.Trim()))
        {
            ValidateTypographyReferenceType(typography.FontFamily.Trim(), "fontFamily", "Font family reference must target a fontFamily token.", tokenMap, messages);
        }
        else if (SplitFontFamilyValues(typography.FontFamily).Count == 0)
        {
            messages.Add("Font family is required.");
        }

        if (typography.FontSize is null ||
            !decimal.TryParse(typography.FontSize.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var fontSize) ||
            fontSize <= 0)
        {
            messages.Add("Font size must be a valid positive number.");
        }

        if (typography.FontSize is null || !IsValidBorderWidthUnit(typography.FontSize.Unit))
        {
            messages.Add("Font size unit must be px or rem.");
        }

        if (typography.FontStyle is not "normal" and not "italic")
        {
            messages.Add("Font style is invalid.");
        }

        if (string.IsNullOrWhiteSpace(typography.FontWeight))
        {
            messages.Add("Font weight is required.");
        }
        else if (IsReferenceString(typography.FontWeight.Trim()))
        {
            ValidateTypographyReferenceType(typography.FontWeight.Trim(), "fontWeight", "Font weight reference must target a fontWeight token.", tokenMap, messages);
        }
        else if (!TryParseFontWeight(typography.FontWeight.Trim(), out _))
        {
            messages.Add("Font weight must be a number between 1 and 1000 or a token reference.");
        }

        if (typography.LetterSpacing is null ||
            !decimal.TryParse(typography.LetterSpacing.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out _))
        {
            messages.Add("Letter spacing must be a valid number.");
        }

        if (typography.LetterSpacing is null || !IsValidBorderWidthUnit(typography.LetterSpacing.Unit))
        {
            messages.Add("Letter spacing unit must be px or rem.");
        }

        if (!decimal.TryParse(typography.LineHeight.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var lineHeight) || lineHeight <= 0)
        {
            messages.Add("Line height must be a valid unitless number.");
        }

        if (typography.TextTransform is not "none" and not "uppercase" and not "lowercase" and not "capitalize")
        {
            messages.Add("Text transform is invalid.");
        }

        return messages;
    }

    private static void ValidateTypographyReferenceType(
        string referenceValue,
        string expectedType,
        string message,
        IReadOnlyDictionary<string, JsonObject>? tokenMap,
        ICollection<string> messages)
    {
        if (tokenMap is null)
        {
            return;
        }

        var referencePath = ExtractReferencePath(referenceValue);
        if (string.IsNullOrWhiteSpace(referencePath) ||
            !tokenMap.TryGetValue(referencePath, out var referenceToken) ||
            !string.Equals(GetString(referenceToken, "$type"), expectedType, StringComparison.Ordinal))
        {
            messages.Add(message);
        }
    }

    private static string GetPrimitiveEditorValue(JsonObject token)
        => GetString(token, "$type") switch
        {
            "duration" => GetDurationParts(token["$value"])?.Value.ToString(CultureInfo.InvariantCulture) ?? string.Empty,
            "dimension" => GetDimensionParts(token["$value"])?.Value.ToString(CultureInfo.InvariantCulture) ?? string.Empty,
            "shadow" => BuildShadowValueString(GetShadowValue(token["$value"])),
            "border" => BuildBorderValueString(GetBorderValue(token["$value"])),
            "typography" => BuildTypographyValueString(GetTypographyValue(token["$value"])),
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
            "shadow" => BuildShadowValueString(GetShadowValue(token["$value"])),
            "border" => BuildBorderValueString(GetBorderValue(token["$value"])),
            "typography" => BuildTypographyValueString(GetTypographyValue(token["$value"])),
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

    private static ShadowValueModel? GetShadowValue(JsonNode? valueNode)
    {
        if (valueNode is not JsonObject valueObject)
        {
            return null;
        }

        var offsetX = GetStructuredValue(valueObject["offsetX"]);
        var offsetY = GetStructuredValue(valueObject["offsetY"]);
        var blur = GetStructuredValue(valueObject["blur"]);
        var spread = GetStructuredValue(valueObject["spread"]);

        return offsetX is null || offsetY is null || blur is null || spread is null
            ? null
            : new ShadowValueModel
            {
                OffsetX = offsetX,
                OffsetY = offsetY,
                Blur = blur,
                Spread = spread,
                Color = valueObject["color"]?.GetValue<string>() ?? string.Empty
            };
    }

    private static BorderValueModel? GetBorderValue(JsonNode? valueNode)
    {
        if (valueNode is not JsonObject valueObject)
        {
            return null;
        }

        var width = GetStructuredValue(valueObject["width"]);
        if (width is null)
        {
            return null;
        }

        return new BorderValueModel
        {
            Width = width,
            Style = valueObject["style"]?.GetValue<string>() ?? string.Empty,
            Color = valueObject["color"]?.GetValue<string>() ?? string.Empty
        };
    }

    private static TypographyValueModel? GetTypographyValue(JsonNode? valueNode)
    {
        if (valueNode is not JsonObject valueObject)
        {
            return null;
        }

        var fontSize = GetStructuredValue(valueObject["fontSize"]);
        var letterSpacing = GetStructuredValue(valueObject["letterSpacing"]);
        if (fontSize is null || letterSpacing is null)
        {
            return null;
        }

        return new TypographyValueModel
        {
            FontFamily = ParseTypographyFontFamily(valueObject["fontFamily"]),
            FontSize = fontSize,
            FontStyle = valueObject["fontStyle"]?.GetValue<string>() ?? string.Empty,
            FontWeight = GetTokenValueString(valueObject["fontWeight"]),
            LetterSpacing = letterSpacing,
            LineHeight = GetTokenValueString(valueObject["lineHeight"]),
            TextTransform = valueObject["textTransform"]?.GetValue<string>() ?? string.Empty
        };
    }

    private static string ParseTypographyFontFamily(JsonNode? valueNode)
    {
        if (valueNode is JsonArray values)
        {
            return string.Join(", ", values.Select(GetTokenValueString).Where(value => !string.IsNullOrWhiteSpace(value)));
        }

        return GetTokenValueString(valueNode);
    }

    private static StructuredValueWithUnitModel? GetStructuredValue(JsonNode? valueNode)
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
            ? new StructuredValueWithUnitModel
            {
                Value = parsedValue.ToString(CultureInfo.InvariantCulture),
                Unit = unit
            }
            : null;
    }

    private static string BuildStructuredUnitValueString((decimal Value, string Unit)? value)
        => value is null
            ? string.Empty
            : $"{value.Value.Value.ToString(CultureInfo.InvariantCulture)}{value.Value.Unit}";

    private static JsonObject BuildShadowJsonValue(ShadowValueModel? shadow)
    {
        var value = shadow ?? new ShadowValueModel();
        return new JsonObject
        {
            ["offsetX"] = BuildStructuredValueNode(value.OffsetX),
            ["offsetY"] = BuildStructuredValueNode(value.OffsetY),
            ["blur"] = BuildStructuredValueNode(value.Blur),
            ["spread"] = BuildStructuredValueNode(value.Spread),
            ["color"] = value.Color.Trim()
        };
    }

    private static JsonObject BuildBorderJsonValue(BorderValueModel? border)
    {
        var value = border ?? new BorderValueModel();
        return new JsonObject
        {
            ["width"] = BuildStructuredValueNode(value.Width),
            ["style"] = value.Style.Trim(),
            ["color"] = value.Color.Trim()
        };
    }

    private static JsonObject BuildTypographyJsonValue(TypographyValueModel? typography)
    {
        var value = typography ?? new TypographyValueModel();
        return new JsonObject
        {
            ["fontFamily"] = BuildTypographyFontFamilyNode(value.FontFamily),
            ["fontSize"] = BuildStructuredValueNode(value.FontSize),
            ["fontStyle"] = value.FontStyle.Trim(),
            ["fontWeight"] = BuildTypographyFontWeightNode(value.FontWeight),
            ["letterSpacing"] = BuildStructuredValueNode(value.LetterSpacing),
            ["lineHeight"] = BuildDecimalValueNode(value.LineHeight),
            ["textTransform"] = value.TextTransform.Trim()
        };
    }

    private static JsonObject BuildStructuredValueNode(StructuredValueWithUnitModel? value)
    {
        var input = value ?? new StructuredValueWithUnitModel();
        _ = decimal.TryParse(input.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedValue);

        return new JsonObject
        {
            ["value"] = parsedValue,
            ["unit"] = input.Unit.Trim()
        };
    }

    private static JsonNode BuildTypographyFontFamilyNode(string fontFamily)
    {
        var trimmedValue = fontFamily.Trim();
        if (IsReferenceString(trimmedValue))
        {
            return trimmedValue;
        }

        var values = SplitFontFamilyValues(trimmedValue);
        var array = new JsonArray();
        foreach (var value in values)
        {
            array.Add(value);
        }

        return array;
    }

    private static JsonNode BuildTypographyFontWeightNode(string fontWeight)
    {
        var trimmedValue = fontWeight.Trim();
        if (IsReferenceString(trimmedValue))
        {
            return trimmedValue;
        }

        _ = int.TryParse(trimmedValue, NumberStyles.None, CultureInfo.InvariantCulture, out var parsedValue);
        return parsedValue;
    }

    private static JsonNode BuildDecimalValueNode(string value)
    {
        _ = decimal.TryParse(value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedValue);
        return parsedValue;
    }

    private static string BuildShadowValueString(ShadowValueModel? shadow)
    {
        if (shadow is null)
        {
            return string.Empty;
        }

        return string.Join(
            " ",
            new[]
            {
                FormatShadowLength(shadow.OffsetX),
                FormatShadowLength(shadow.OffsetY),
                FormatShadowLength(shadow.Blur),
                FormatShadowLength(shadow.Spread),
                shadow.Color.Trim()
            }.Where(part => !string.IsNullOrWhiteSpace(part)));
    }

    private static string BuildBorderValueString(BorderValueModel? border)
    {
        if (border is null)
        {
            return string.Empty;
        }

        var width = FormatShadowLength(border.Width);
        return string.Join(
            " ",
            new[]
            {
                width,
                border.Style.Trim(),
                border.Color.Trim()
            }.Where(part => !string.IsNullOrWhiteSpace(part)));
    }

    private static string BuildTypographyValueString(TypographyValueModel? typography)
    {
        if (typography is null)
        {
            return string.Empty;
        }

        return string.Join(
            " ",
            new[]
            {
                typography.FontStyle.Trim(),
                typography.FontWeight.Trim(),
                $"{FormatStructuredLength(typography.FontSize)}/{typography.LineHeight.Trim()}",
                BuildTypographyFontFamilyCssValue(typography.FontFamily)
            }.Where(part => !string.IsNullOrWhiteSpace(part)));
    }

    private static string BuildTypographyDisplayValue(
        TypographyValueModel? typography,
        IReadOnlyDictionary<string, string> resolvedTokens)
    {
        if (typography is null)
        {
            return string.Empty;
        }

        var familyLabel = ResolveTypographyFamilyLabel(typography.FontFamily, resolvedTokens);
        var fontWeight = ResolveTypographyWeight(typography.FontWeight, resolvedTokens);
        return $"{familyLabel} · {FormatStructuredLength(typography.FontSize)} / {typography.LineHeight.Trim()} · {fontWeight}";
    }

    private static string ResolveTypographyFamilyLabel(string fontFamily, IReadOnlyDictionary<string, string> resolvedTokens)
    {
        var resolvedValue = ResolveTypographyReference(fontFamily, resolvedTokens);
        var source = string.IsNullOrWhiteSpace(resolvedValue) ? fontFamily : resolvedValue;
        var firstSegment = source.Split(',')[0].Trim().Trim('"', '\'');
        return string.IsNullOrWhiteSpace(firstSegment)
            ? "Font"
            : firstSegment;
    }

    private static string ResolveTypographyWeight(string fontWeight, IReadOnlyDictionary<string, string> resolvedTokens)
    {
        var resolvedValue = ResolveTypographyReference(fontWeight, resolvedTokens);
        return string.IsNullOrWhiteSpace(resolvedValue)
            ? fontWeight.Trim()
            : resolvedValue.Trim();
    }

    private static string ResolveTypographyFontFamilyValue(string fontFamily, IReadOnlyDictionary<string, string> resolvedTokens)
    {
        var resolvedValue = ResolveTypographyReference(fontFamily, resolvedTokens);
        return string.IsNullOrWhiteSpace(resolvedValue)
            ? BuildTypographyFontFamilyCssValue(fontFamily)
            : resolvedValue.Trim();
    }

    private static string ResolveTypographyReference(string value, IReadOnlyDictionary<string, string> resolvedTokens)
    {
        var trimmedValue = value.Trim();
        if (!IsReferenceString(trimmedValue))
        {
            return string.Empty;
        }

        var referencePath = ExtractReferencePath(trimmedValue);
        return resolvedTokens.GetValueOrDefault(referencePath, string.Empty);
    }

    private static string BuildTypographyFontFamilyCssValue(string fontFamily)
    {
        var trimmedValue = fontFamily.Trim();
        return IsReferenceString(trimmedValue)
            ? trimmedValue
            : string.Join(", ", SplitFontFamilyValues(trimmedValue));
    }

    private static List<string> SplitFontFamilyValues(string fontFamily)
        => fontFamily
            .Split(',', StringSplitOptions.RemoveEmptyEntries)
            .Select(value => value.Trim())
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .ToList();

    private static string FormatShadowLength(StructuredValueWithUnitModel? value)
    {
        if (value is null || !decimal.TryParse(value.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedValue))
        {
            return string.Empty;
        }

        if (parsedValue == 0)
        {
            return "0";
        }

        return $"{parsedValue.ToString(CultureInfo.InvariantCulture)}{value.Unit.Trim()}";
    }

    private static string FormatStructuredLength(StructuredValueWithUnitModel? value, bool includeZeroUnit = false)
    {
        if (value is null || !decimal.TryParse(value.Value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedValue))
        {
            return string.Empty;
        }

        if (parsedValue == 0 && includeZeroUnit)
        {
            return $"0{value.Unit.Trim()}";
        }

        return FormatShadowLength(value);
    }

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

    private static List<string> SyncTokenOrderAfterUpsert(
        IReadOnlyList<string>? existingOrder,
        IReadOnlyList<LogicalTokenEntry> previousLogicalTokens,
        IReadOnlyList<LogicalTokenEntry> logicalTokens,
        string tokenPath,
        string? originalPath)
    {
        var baselineOrder = (existingOrder is { Count: > 0 }
                ? existingOrder
                : previousLogicalTokens.Select(x => x.Path).ToList())
            .Where(path => !string.IsNullOrWhiteSpace(path))
            .Select(path => path.Trim())
            .ToList();
        var originalIndex = !string.IsNullOrWhiteSpace(originalPath)
            ? baselineOrder.FindIndex(path => string.Equals(path, originalPath, StringComparison.Ordinal))
            : -1;

        if (originalIndex >= 0)
        {
            baselineOrder[originalIndex] = tokenPath;
        }
        else if (!baselineOrder.Contains(tokenPath, StringComparer.Ordinal))
        {
            baselineOrder.Add(tokenPath);
        }

        return GetNormalizedTokenOrder(baselineOrder, logicalTokens);
    }

    private static List<string> RemoveTokenPathFromOrder(IReadOnlyList<string>? existingOrder, string tokenPath)
        => (existingOrder ?? [])
            .Where(path => !string.Equals(path, tokenPath, StringComparison.Ordinal))
            .ToList();

    private static List<string> GetNormalizedTokenOrder(
        IReadOnlyList<string>? existingOrder,
        IReadOnlyList<LogicalTokenEntry> logicalTokens)
    {
        var tokenPaths = logicalTokens.Select(x => x.Path).ToList();
        var pathSet = new HashSet<string>(tokenPaths, StringComparer.Ordinal);
        var normalized = new List<string>(tokenPaths.Count);
        var seen = new HashSet<string>(StringComparer.Ordinal);

        foreach (var path in existingOrder ?? [])
        {
            if (string.IsNullOrWhiteSpace(path) || !pathSet.Contains(path) || !seen.Add(path))
            {
                continue;
            }

            normalized.Add(path);
        }

        foreach (var path in tokenPaths)
        {
            if (seen.Add(path))
            {
                normalized.Add(path);
            }
        }

        return normalized;
    }

    private static string GetFriendlyLabelFromPath(string path)
        => string.Join(' ', GetDisplaySegments(path).Select(GetFriendlySegment));

    private static string GetLabel(JsonObject token, string tokenPath)
        => token["$extensions"]?["themeWorkbench"]?["label"]?.GetValue<string>()
            ?? GetFriendlyLabelFromPath(tokenPath);

    private static string GetDeleteTokenId(JsonObject token, string tokenPath, LogicalTokenKind kind)
        => kind == LogicalTokenKind.Semantic
            ? GetSemanticTokenId(token, tokenPath)
            : GetTokenId(token, tokenPath);

    private static string GetTokenId(JsonObject token, string tokenPath)
        => token["$extensions"]?["themeWorkbench"]?["id"]?.GetValue<string>()
            ?? $"primitive:{tokenPath}";

    private static string GetSemanticTokenId(JsonObject token, string tokenPath)
        => token["$extensions"]?["themeWorkbench"]?["id"]?.GetValue<string>()
            ?? $"semantic:{tokenPath}";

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

    [GeneratedRegex("[a-z0-9-]+")]
    private static partial Regex PathSegmentRegex();

    [GeneratedRegex("^[a-z0-9-]+$")]
    private static partial Regex AliasCharactersRegex();

    [GeneratedRegex("[^a-z0-9]+")]
    private static partial Regex InvalidAliasCharactersRegex();

    [GeneratedRegex("[^a-z0-9.-]+")]
    private static partial Regex SemanticInvalidAliasCharactersRegex();

    [GeneratedRegex("-+")]
    private static partial Regex SeparatorRegex();

    [GeneratedRegex("(px|rem|em|%|vh|vw|ms|s)\\s*$", RegexOptions.IgnoreCase)]
    private static partial Regex CssUnitRegex();

    private sealed record DeleteTokenLookup(string? TokenId, string TokenPath);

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
