using System.Text.Json.Nodes;

namespace Site17._4.ThemeWorkbench.Models;

public sealed class DesignTokenDocument
{
    public Guid Id { get; set; }

    public string Name { get; set; } = "Default Theme";

    public JsonObject Json { get; set; } = [];

    public string Status { get; set; } = "draft";

    public DateTime CreatedDateUtc { get; set; }

    public DateTime UpdatedDateUtc { get; set; }

    public bool Active { get; set; } = true;

    public List<string> TokenOrder { get; set; } = [];
}
