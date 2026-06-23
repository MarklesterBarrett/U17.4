using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Site17._4.ThemeWorkbench.Models;

namespace Site17._4.ThemeWorkbench.Services;

public sealed partial class DesignTokenBuildService
{
    public DtcgImportPreviewResult PreviewDtcgImport(string json)
    {
        var analysis = AnalyzeDtcgSourceTokens(json);
        var sourceTokens = analysis.SourceTokens;
        return new DtcgImportPreviewResult
        {
            TotalTokenCount = sourceTokens.Count,
            TypeCounts = sourceTokens
                .GroupBy(token => token.SourceType, StringComparer.OrdinalIgnoreCase)
                .OrderByDescending(group => group.Count())
                .ThenBy(group => group.Key, StringComparer.OrdinalIgnoreCase)
                .Select(group => new DtcgImportTypeCount
                {
                    Type = string.IsNullOrWhiteSpace(group.Key) ? "unknown" : group.Key,
                    Count = group.Count()
                })
                .ToList(),
            DetectedReferenceCount = sourceTokens.Count(token => token.IsReference),
            SupportedTokenCount = analysis.SupportedTokenCount,
            UnsupportedTokenCount = analysis.UnsupportedTokenCount,
            DetectedFormat = analysis.DetectedFormat,
            CanImport = analysis.SupportedTokenCount > 0,
            ValidationMessage = BuildDtcgValidationMessage(analysis)
        };
    }

    public DtcgImportResult ImportDtcgTokens(DesignTokenDocument document, DtcgImportRequestModel model)
    {
        var analysis = AnalyzeDtcgSourceTokens(model.Json);
        var sourceTokens = analysis.SourceTokens;
        if (analysis.SupportedTokenCount == 0)
        {
            throw new InvalidOperationException(BuildDtcgValidationMessage(analysis));
        }

        var strategy = ParseDtcgImportStrategy(model.Strategy);
        var workingJson = (JsonObject)document.Json.DeepClone();
        DesignTokenDocumentNormalizer.Normalize(workingJson);
        var activeThemeKey = DesignTokenDocumentNormalizer.GetActiveThemeKey(workingJson);
        var existingLogicalTokens = BuildLogicalTokens(workingJson, activeThemeKey);
        var existingByPath = existingLogicalTokens.ToDictionary(entry => entry.Path, StringComparer.Ordinal);
        var importPlans = new List<DtcgImportPlan>();
        var skipped = new List<DtcgImportIssue>();
        var conflicts = new List<DtcgImportIssue>();

        foreach (var sourceToken in sourceTokens)
        {
            var plan = BuildDtcgImportPlan(sourceToken, strategy);
            if (plan.SkipReason is not null)
            {
                skipped.Add(new DtcgImportIssue
                {
                    TokenName = sourceToken.SourcePath,
                    Reason = plan.SkipReason
                });
                continue;
            }

            if (existingByPath.TryGetValue(plan.TargetPath, out var existingToken))
            {
                conflicts.Add(new DtcgImportIssue
                {
                    TokenName = sourceToken.SourcePath,
                    Reason = $"Token '{plan.TargetPath}' already exists."
                });

                if (string.Equals(GetString(existingToken.Token, "$type"), plan.ThemeWorkbenchType, StringComparison.Ordinal))
                {
                    importPlans.Add(plan with
                    {
                        UseExistingTarget = true,
                        ExistingTargetKind = existingToken.Kind
                    });
                }

                continue;
            }

            importPlans.Add(plan);
        }

        var targetMap = BuildAvailableDtcgTargetMap(importPlans);
        var unresolved = new List<DtcgImportIssue>();
        var importedPaths = new List<string>();
        var importedPrimitiveCount = 0;
        var importedSemanticCount = 0;

        foreach (var plan in importPlans.Where(plan => !plan.UseExistingTarget))
        {
            if (plan.SourceToken.IsReference)
            {
                if (string.Equals(plan.SourceToken.SourcePath, plan.SourceToken.ReferenceTarget, StringComparison.Ordinal))
                {
                    unresolved.Add(new DtcgImportIssue
                    {
                        TokenName = plan.SourceToken.SourcePath,
                        Reason = "Self references are not supported."
                    });
                    continue;
                }

                if (!TryResolveDtcgReferenceTarget(targetMap, plan.SourceToken.ReferenceTarget!, out var target))
                {
                    unresolved.Add(new DtcgImportIssue
                    {
                        TokenName = plan.SourceToken.SourcePath,
                        Reason = $"Reference target '{plan.SourceToken.ReferenceTarget}' could not be resolved."
                    });
                    continue;
                }

                if (!string.Equals(target.ThemeWorkbenchType, plan.ThemeWorkbenchType, StringComparison.Ordinal))
                {
                    unresolved.Add(new DtcgImportIssue
                    {
                        TokenName = plan.SourceToken.SourcePath,
                        Reason = $"Reference target '{plan.SourceToken.ReferenceTarget}' does not match type '{plan.ThemeWorkbenchType}'."
                    });
                    continue;
                }

                AddImportedReferenceToken(workingJson, activeThemeKey, plan, target.TargetPath);
            }
            else
            {
                if (!TryBuildImportedLiteralValueNode(plan, out var literalValue, out var failureReason))
                {
                    skipped.Add(new DtcgImportIssue
                    {
                        TokenName = plan.SourceToken.SourcePath,
                        Reason = failureReason
                    });
                    continue;
                }

                AddImportedLiteralToken(workingJson, activeThemeKey, plan, literalValue!);
            }

            importedPaths.Add(plan.TargetPath);
            if (plan.TargetKind == LogicalTokenKind.Semantic)
            {
                importedSemanticCount++;
            }
            else
            {
                importedPrimitiveCount++;
            }
        }

        ValidateDocumentOrThrow(workingJson);
        document.Json = workingJson;
        document.TokenOrder = GetNormalizedTokenOrder(
            [.. document.TokenOrder, .. importedPaths],
            BuildLogicalTokens(workingJson, activeThemeKey));

        return new DtcgImportResult
        {
            ImportedPrimitiveCount = importedPrimitiveCount,
            ImportedSemanticCount = importedSemanticCount,
            SkippedCount = skipped.Count,
            UnresolvedReferenceCount = unresolved.Count,
            DuplicateConflictCount = conflicts.Count,
            SkippedTokens = skipped
                .OrderBy(issue => issue.TokenName, StringComparer.Ordinal)
                .ToList(),
            UnresolvedReferences = unresolved
                .OrderBy(issue => issue.TokenName, StringComparer.Ordinal)
                .ToList(),
            Conflicts = conflicts
                .OrderBy(issue => issue.TokenName, StringComparer.Ordinal)
                .ToList()
        };
    }

    private static DtcgSourceAnalysis AnalyzeDtcgSourceTokens(string json)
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

        if (node is not JsonObject root)
        {
            throw new InvalidOperationException("Import JSON must be an object.");
        }

        var result = new List<DtcgSourceToken>();
        var sawDtcgSyntax = root.ContainsKey("$schema");
        var sawTokensStudioSyntax = root.ContainsKey("$themes") || root.ContainsKey("$metadata");
        Walk(root, []);
        var supportedTokenCount = result.Count(IsSupportedDtcgToken);
        return new DtcgSourceAnalysis(
            result,
            DetectDtcgSourceFormat(sawDtcgSyntax, sawTokensStudioSyntax),
            supportedTokenCount,
            result.Count - supportedTokenCount);

        void Walk(JsonObject current, IReadOnlyList<string> parentSegments)
        {
            foreach (var property in current)
            {
                if (property.Key.StartsWith('$'))
                {
                    continue;
                }

                if (property.Value is not JsonObject child)
                {
                    continue;
                }

                var segments = parentSegments.Count == 0
                    ? new List<string> { property.Key }
                    : [.. parentSegments, property.Key];

                if (TryCreateDtcgSourceToken(child, segments, out var sourceToken, out var syntax))
                {
                    result.Add(sourceToken!);
                    sawDtcgSyntax |= syntax == DtcgTokenSyntax.Dtcg;
                    sawTokensStudioSyntax |= syntax == DtcgTokenSyntax.TokensStudio;
                    continue;
                }

                Walk(child, segments);
            }
        }
    }

    private static bool TryCreateDtcgSourceToken(
        JsonObject child,
        IReadOnlyList<string> segments,
        out DtcgSourceToken? sourceToken,
        out DtcgTokenSyntax syntax)
    {
        sourceToken = null;
        syntax = DtcgTokenSyntax.Unknown;

        string? typeKey = null;
        string? valueKey = null;
        if (child.ContainsKey("$type") && child.ContainsKey("$value"))
        {
            typeKey = "$type";
            valueKey = "$value";
            syntax = DtcgTokenSyntax.Dtcg;
        }
        else if (child.ContainsKey("type") && child.ContainsKey("value"))
        {
            typeKey = "type";
            valueKey = "value";
            syntax = DtcgTokenSyntax.TokensStudio;
        }

        if (typeKey is null || valueKey is null)
        {
            return false;
        }

        var sourcePath = string.Join(".", segments);
        var sourceType = child[typeKey]?.GetValue<string>()?.Trim() ?? string.Empty;
        var valueNode = child[valueKey]?.DeepClone();
        sourceToken = new DtcgSourceToken(
            sourcePath,
            sourceType,
            valueNode,
            TryGetExactDtcgReferenceTarget(valueNode, out var referenceTarget),
            referenceTarget);
        return true;
    }

    private static string DetectDtcgSourceFormat(bool sawDtcgSyntax, bool sawTokensStudioSyntax)
        => sawDtcgSyntax
            ? "DTCG"
            : sawTokensStudioSyntax
                ? "Tokens Studio"
                : "Unknown";

    private static bool IsSupportedDtcgToken(DtcgSourceToken sourceToken)
        => TryMapDtcgType(sourceToken, out _, out _);

    private static string BuildDtcgValidationMessage(DtcgSourceAnalysis analysis)
        => analysis.SupportedTokenCount > 0
            ? string.Empty
            : "No supported DTCG tokens were found in this file.";

    private static DtcgImportStrategy ParseDtcgImportStrategy(string? strategy)
        => strategy?.Trim() switch
        {
            "convertReferencesToSemantic" => DtcgImportStrategy.ConvertReferencesToSemantic,
            "importAsIs" or "" or null => DtcgImportStrategy.ImportAsIs,
            _ => throw new InvalidOperationException("Import strategy is invalid.")
        };

    private static DtcgImportPlan BuildDtcgImportPlan(DtcgSourceToken sourceToken, DtcgImportStrategy strategy)
    {
        if (!TryMapDtcgType(sourceToken, out var themeWorkbenchType, out var skipReason))
        {
            return new DtcgImportPlan(sourceToken, string.Empty, string.Empty, LogicalTokenKind.Primitive, skipReason);
        }

        var targetKind = strategy == DtcgImportStrategy.ConvertReferencesToSemantic && sourceToken.IsReference
            ? LogicalTokenKind.Semantic
            : LogicalTokenKind.Primitive;
        try
        {
            var targetPath = targetKind == LogicalTokenKind.Semantic
                ? BuildImportedSemanticPath(sourceToken.SourcePath)
                : BuildImportedPrimitivePath(sourceToken.SourcePath, themeWorkbenchType);

            return new DtcgImportPlan(sourceToken, themeWorkbenchType, targetPath, targetKind, null);
        }
        catch (InvalidOperationException exception)
        {
            return new DtcgImportPlan(sourceToken, string.Empty, string.Empty, LogicalTokenKind.Primitive, exception.Message);
        }
    }

    private static Dictionary<string, DtcgResolvedTarget> BuildAvailableDtcgTargetMap(IEnumerable<DtcgImportPlan> plans)
    {
        var targetMap = new Dictionary<string, DtcgResolvedTarget>(StringComparer.Ordinal);
        foreach (var plan in plans)
        {
            var kind = plan.UseExistingTarget ? plan.ExistingTargetKind : plan.TargetKind;
            targetMap[plan.SourceToken.SourcePath] = new DtcgResolvedTarget(
                plan.TargetPath,
                plan.ThemeWorkbenchType,
                kind);
        }

        return targetMap;
    }

    private static bool TryResolveDtcgReferenceTarget(
        IReadOnlyDictionary<string, DtcgResolvedTarget> targetMap,
        string referenceTarget,
        out DtcgResolvedTarget target)
        => targetMap.TryGetValue(referenceTarget, out target!);

    private static bool TryMapDtcgType(
        DtcgSourceToken sourceToken,
        out string themeWorkbenchType,
        out string skipReason)
    {
        switch (sourceToken.SourceType.Trim().ToLowerInvariant())
        {
            case "color":
                themeWorkbenchType = "color";
                skipReason = string.Empty;
                return true;
            case "dimension":
                themeWorkbenchType = "dimension";
                skipReason = string.Empty;
                return true;
            case "number":
                themeWorkbenchType = "number";
                skipReason = string.Empty;
                return true;
            case "fontweight":
                themeWorkbenchType = "fontWeight";
                skipReason = string.Empty;
                return true;
            case "string":
                if (LooksLikeFontFamilyToken(sourceToken.SourcePath))
                {
                    themeWorkbenchType = "fontFamily";
                    skipReason = string.Empty;
                    return true;
                }

                themeWorkbenchType = string.Empty;
                skipReason = "String tokens are only imported when the token name clearly indicates font-family.";
                return false;
            default:
                themeWorkbenchType = string.Empty;
                skipReason = $"Unsupported DTCG type '{sourceToken.SourceType}'.";
                return false;
        }
    }

    private static bool LooksLikeFontFamilyToken(string sourcePath)
    {
        var normalized = sourcePath.Trim().ToLowerInvariant().Replace('_', '-');
        return normalized.Contains("font-family", StringComparison.Ordinal) ||
               normalized.Contains("fontfamily", StringComparison.Ordinal);
    }

    private static string BuildImportedPrimitivePath(string sourcePath, string themeWorkbenchType)
    {
        var normalizedName = sourcePath.Replace('.', '-');
        var alias = BuildPrimitiveAlias(normalizedName);
        ValidatePrimitiveAlias(alias);
        return $"{GetPrimitivePrefix(themeWorkbenchType)}{alias}";
    }

    private static string BuildImportedSemanticPath(string sourcePath)
    {
        var alias = BuildSemanticAlias(sourcePath.Replace('_', '-'));
        ValidateSemanticAlias(alias);
        return alias;
    }

    private static bool TryBuildImportedLiteralValueNode(
        DtcgImportPlan plan,
        out JsonNode? valueNode,
        out string failureReason)
    {
        valueNode = null;
        failureReason = string.Empty;

        switch (plan.ThemeWorkbenchType)
        {
            case "color":
                if (!TryBuildImportedColorValueNode(plan.SourceToken.ValueNode, out valueNode))
                {
                    failureReason = "Colour value could not be normalised to a hex value.";
                    return false;
                }
                return true;
            case "dimension":
                if (GetDimensionParts(plan.SourceToken.ValueNode) is not { } dimensionValue)
                {
                    failureReason = "Dimension value is invalid.";
                    return false;
                }

                valueNode = new JsonObject
                {
                    ["value"] = dimensionValue.Value,
                    ["unit"] = dimensionValue.Unit
                };
                return true;
            case "number":
                if (!decimal.TryParse(GetTokenValueString(plan.SourceToken.ValueNode), NumberStyles.Float, CultureInfo.InvariantCulture, out var numberValue))
                {
                    failureReason = "Number value is invalid.";
                    return false;
                }

                valueNode = JsonValue.Create(numberValue);
                return true;
            case "fontWeight":
                if (!TryParseFontWeight(GetTokenValueString(plan.SourceToken.ValueNode), out var fontWeight))
                {
                    failureReason = "Font weight value is invalid.";
                    return false;
                }

                valueNode = JsonValue.Create(fontWeight);
                return true;
            case "fontFamily":
                var fontFamily = GetTokenValueString(plan.SourceToken.ValueNode).Trim();
                if (!IsValidFontFamilyValue(fontFamily))
                {
                    failureReason = "Font family value is invalid.";
                    return false;
                }

                valueNode = JsonValue.Create(fontFamily);
                return true;
            default:
                failureReason = $"Unsupported import target type '{plan.ThemeWorkbenchType}'.";
                return false;
        }
    }

    private static bool TryBuildImportedColorValueNode(JsonNode? valueNode, out JsonNode? normalizedValue)
    {
        normalizedValue = null;

        if (valueNode is JsonValue)
        {
            var directValue = GetTokenValueString(valueNode).Trim();
            if (ColorValueRegex().IsMatch(directValue))
            {
                normalizedValue = JsonValue.Create(directValue);
                return true;
            }

            return false;
        }

        if (valueNode is not JsonObject colorObject)
        {
            return false;
        }

        var hex = colorObject["hex"]?.GetValue<string>()?.Trim();
        if (!string.IsNullOrWhiteSpace(hex) && ColorValueRegex().IsMatch(hex))
        {
            normalizedValue = JsonValue.Create(hex);
            return true;
        }

        if (colorObject["components"] is not JsonArray components || components.Count < 3)
        {
            return false;
        }

        var alpha = 1m;
        if (colorObject["alpha"] is not null &&
            decimal.TryParse(GetTokenValueString(colorObject["alpha"]), NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedAlpha))
        {
            alpha = parsedAlpha;
        }

        if (!TryConvertColorComponent(components[0], out var red) ||
            !TryConvertColorComponent(components[1], out var green) ||
            !TryConvertColorComponent(components[2], out var blue))
        {
            return false;
        }

        var alphaByte = (int)Math.Round(Math.Clamp(alpha, 0m, 1m) * 255m, MidpointRounding.AwayFromZero);
        var hexValue = alphaByte < 255
            ? $"#{red:X2}{green:X2}{blue:X2}{alphaByte:X2}".ToLowerInvariant()
            : $"#{red:X2}{green:X2}{blue:X2}".ToLowerInvariant();

        normalizedValue = JsonValue.Create(hexValue);
        return true;
    }

    private static bool TryConvertColorComponent(JsonNode? componentNode, out int component)
    {
        component = 0;
        if (!decimal.TryParse(GetTokenValueString(componentNode), NumberStyles.Float, CultureInfo.InvariantCulture, out var rawValue))
        {
            return false;
        }

        if (rawValue <= 1m)
        {
            component = (int)Math.Round(Math.Clamp(rawValue, 0m, 1m) * 255m, MidpointRounding.AwayFromZero);
            return true;
        }

        if (rawValue <= 255m)
        {
            component = (int)Math.Round(Math.Clamp(rawValue, 0m, 255m), MidpointRounding.AwayFromZero);
            return true;
        }

        return false;
    }

    private static void AddImportedLiteralToken(
        JsonObject root,
        string activeThemeKey,
        DtcgImportPlan plan,
        JsonNode valueNode)
    {
        if (plan.TargetKind == LogicalTokenKind.Semantic)
        {
            throw new InvalidOperationException("Literal tokens cannot be imported as semantic tokens.");
        }

        var tokenNode = EnsureTokenPath(root, plan.TargetPath);
        tokenNode.Clear();
        tokenNode["$type"] = plan.ThemeWorkbenchType;
        tokenNode["$value"] = valueNode.DeepClone();
        tokenNode["$extensions"] = BuildThemeWorkbenchMetadataNode(
            ResolveImportedPrimitiveId(plan.TargetPath),
            plan.SourceToken.SourcePath);
    }

    private static void AddImportedReferenceToken(
        JsonObject root,
        string activeThemeKey,
        DtcgImportPlan plan,
        string resolvedTargetPath)
    {
        if (plan.TargetKind == LogicalTokenKind.Semantic)
        {
            var semanticNode = EnsureLogicalTokenPath(root, plan.TargetPath, activeThemeKey);
            semanticNode.Clear();
            semanticNode["$type"] = plan.ThemeWorkbenchType;
            semanticNode["$value"] = $"{{{resolvedTargetPath}}}";
            semanticNode["$extensions"] = BuildThemeWorkbenchMetadataNode(
                ResolveImportedSemanticId(plan.TargetPath),
                plan.SourceToken.SourcePath);
            return;
        }

        var primitiveNode = EnsureTokenPath(root, plan.TargetPath);
        primitiveNode.Clear();
        primitiveNode["$type"] = plan.ThemeWorkbenchType;
        primitiveNode["$value"] = $"{{{resolvedTargetPath}}}";
        primitiveNode["$extensions"] = BuildThemeWorkbenchMetadataNode(
            ResolveImportedPrimitiveId(plan.TargetPath),
            plan.SourceToken.SourcePath);
    }

    private static JsonObject BuildThemeWorkbenchMetadataNode(string id, string label)
        => new()
        {
            ["themeWorkbench"] = new JsonObject
            {
                ["id"] = id,
                ["label"] = label
            }
        };

    private static string ResolveImportedPrimitiveId(string tokenPath)
        => $"primitive:{tokenPath}";

    private static string ResolveImportedSemanticId(string tokenPath)
        => $"semantic:{tokenPath}";

    private static bool TryGetExactDtcgReferenceTarget(JsonNode? valueNode, out string? referenceTarget)
    {
        referenceTarget = null;
        if (valueNode is not JsonValue)
        {
            return false;
        }

        var rawValue = GetTokenValueString(valueNode).Trim();
        var match = ExactReferenceRegex().Match(rawValue);
        if (!match.Success)
        {
            return false;
        }

        referenceTarget = match.Groups[1].Value.Trim();
        return !string.IsNullOrWhiteSpace(referenceTarget);
    }

    [GeneratedRegex("^\\{([^{}]+)\\}$")]
    private static partial Regex ExactReferenceRegex();

    private sealed record DtcgSourceToken(
        string SourcePath,
        string SourceType,
        JsonNode? ValueNode,
        bool IsReference,
        string? ReferenceTarget);

    private sealed record DtcgSourceAnalysis(
        IReadOnlyList<DtcgSourceToken> SourceTokens,
        string DetectedFormat,
        int SupportedTokenCount,
        int UnsupportedTokenCount);

    private sealed record DtcgImportPlan(
        DtcgSourceToken SourceToken,
        string ThemeWorkbenchType,
        string TargetPath,
        LogicalTokenKind TargetKind,
        string? SkipReason,
        bool UseExistingTarget = false,
        LogicalTokenKind ExistingTargetKind = LogicalTokenKind.Primitive);

    private sealed record DtcgResolvedTarget(
        string TargetPath,
        string ThemeWorkbenchType,
        LogicalTokenKind TargetKind);

    private enum DtcgTokenSyntax
    {
        Unknown,
        Dtcg,
        TokensStudio
    }

    private enum DtcgImportStrategy
    {
        ImportAsIs,
        ConvertReferencesToSemantic
    }
}
