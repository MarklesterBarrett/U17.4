using System.Text.Json.Nodes;

namespace Site17._4.ThemeWorkbench.Models;

public sealed class TokenEditorModel
{
    public string? Id { get; set; }

    public string Type { get; set; } = "color";

    public string Label { get; set; } = string.Empty;

    public string Path { get; set; } = string.Empty;

    public string? OriginalPath { get; set; }

    public string Value { get; set; } = string.Empty;

    public string? Unit { get; set; }

    public ShadowValueModel? Shadow { get; set; }

    public BorderValueModel? Border { get; set; }

    public TypographyValueModel? Typography { get; set; }

    public string? Description { get; set; }
}

public sealed class SemanticTokenEditorModel
{
    public string? Id { get; set; }

    public string Type { get; set; } = "color";

    public string Label { get; set; } = string.Empty;

    public string Path { get; set; } = string.Empty;

    public string? OriginalPath { get; set; }

    public string SourcePath { get; set; } = string.Empty;
}

public sealed class StructuredValueWithUnitModel
{
    public string Value { get; set; } = string.Empty;

    public string Unit { get; set; } = string.Empty;
}

public sealed class ShadowValueModel
{
    public StructuredValueWithUnitModel OffsetX { get; set; } = new();

    public StructuredValueWithUnitModel OffsetY { get; set; } = new();

    public StructuredValueWithUnitModel Blur { get; set; } = new();

    public StructuredValueWithUnitModel Spread { get; set; } = new();

    public string Color { get; set; } = string.Empty;
}

public sealed class BorderValueModel
{
    public StructuredValueWithUnitModel Width { get; set; } = new();

    public string Style { get; set; } = string.Empty;

    public string Color { get; set; } = string.Empty;
}

public sealed class TypographyValueModel
{
    public string FontFamily { get; set; } = string.Empty;

    public StructuredValueWithUnitModel FontSize { get; set; } = new();

    public string FontStyle { get; set; } = string.Empty;

    public string FontWeight { get; set; } = string.Empty;

    public StructuredValueWithUnitModel LetterSpacing { get; set; } = new();

    public string LineHeight { get; set; } = string.Empty;

    public string TextTransform { get; set; } = string.Empty;
}

public sealed class TokenImportModel
{
    public string Json { get; set; } = string.Empty;
}

public sealed class DtcgImportPreviewRequestModel
{
    public string Json { get; set; } = string.Empty;
}

public sealed class DtcgImportRequestModel
{
    public string Json { get; set; } = string.Empty;

    public string Strategy { get; set; } = string.Empty;
}

public sealed class DtcgImportTypeCount
{
    public string Type { get; set; } = string.Empty;

    public int Count { get; set; }
}

public sealed class DtcgImportIssue
{
    public string TokenName { get; set; } = string.Empty;

    public string Reason { get; set; } = string.Empty;
}

public sealed class DtcgImportPreviewResult
{
    public int TotalTokenCount { get; set; }

    public IReadOnlyList<DtcgImportTypeCount> TypeCounts { get; set; } = [];

    public int DetectedReferenceCount { get; set; }

    public int SupportedTokenCount { get; set; }

    public int UnsupportedTokenCount { get; set; }

    public string DetectedFormat { get; set; } = string.Empty;

    public bool CanImport { get; set; }

    public string ValidationMessage { get; set; } = string.Empty;
}

public sealed class DtcgImportResult
{
    public int ImportedPrimitiveCount { get; set; }

    public int ImportedSemanticCount { get; set; }

    public int SkippedCount { get; set; }

    public int UnresolvedReferenceCount { get; set; }

    public int DuplicateConflictCount { get; set; }

    public IReadOnlyList<DtcgImportIssue> SkippedTokens { get; set; } = [];

    public IReadOnlyList<DtcgImportIssue> UnresolvedReferences { get; set; } = [];

    public IReadOnlyList<DtcgImportIssue> Conflicts { get; set; } = [];
}

public sealed class DtcgImportResponse
{
    public ThemeWorkbenchState State { get; set; } = new();

    public DtcgImportResult Summary { get; set; } = new();
}

public sealed class TokenReorderModel
{
    public IReadOnlyList<string> OrderedPaths { get; set; } = [];
}

public sealed class DeleteTokenResult
{
    public bool CanDelete { get; set; }

    public string TokenPath { get; set; } = string.Empty;

    public string Label { get; set; } = string.Empty;

    public IReadOnlyList<string> Dependents { get; set; } = [];

    public string? Message { get; set; }
}

public sealed class ThemeWorkbenchState
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public string ActiveThemeKey { get; set; } = string.Empty;

    public DateTime UpdatedDateUtc { get; set; }

    public IReadOnlyList<TokenListItem> FoundationPrimitives { get; set; } = [];

    public IReadOnlyList<SemanticTokenItem> SemanticTokens { get; set; } = [];

    public IReadOnlyList<string> TokenOrder { get; set; } = [];

    public string TokenJson { get; set; } = "{}";

    public string DraftCss { get; set; } = string.Empty;

    public string PublishedCss { get; set; } = string.Empty;

    public IReadOnlyDictionary<string, IReadOnlyList<string>> DependencyGraph { get; set; } =
        new Dictionary<string, IReadOnlyList<string>>();

    public IReadOnlyList<string> ValidationMessages { get; set; } = [];
}

public sealed class TokenListItem
{
    public string Id { get; set; } = string.Empty;

    public string Type { get; set; } = string.Empty;

    public string Label { get; set; } = string.Empty;

    public string Path { get; set; } = string.Empty;

    public string Value { get; set; } = string.Empty;

    public string? Unit { get; set; }

    public ShadowValueModel? Shadow { get; set; }

    public BorderValueModel? Border { get; set; }

    public TypographyValueModel? Typography { get; set; }

    public string? Description { get; set; }

    public string GeneratedCssVariable { get; set; } = string.Empty;

    public string ResolvedValue { get; set; } = string.Empty;

    public int UsageCount { get; set; }

    public IReadOnlyList<string> Dependencies { get; set; } = [];

    public JsonObject RawToken { get; set; } = [];
}

public sealed class SemanticTokenItem
{
    public string Id { get; set; } = string.Empty;

    public string Type { get; set; } = string.Empty;

    public string Label { get; set; } = string.Empty;

    public string Path { get; set; } = string.Empty;

    public string Value { get; set; } = string.Empty;

    public string ResolvedValue { get; set; } = string.Empty;

    public int UsageCount { get; set; }

    public IReadOnlyList<string> Dependencies { get; set; } = [];
}
