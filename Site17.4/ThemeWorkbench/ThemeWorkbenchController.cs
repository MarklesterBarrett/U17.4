using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Site17._4.ThemeWorkbench.Models;
using Site17._4.ThemeWorkbench.Services;
using Umbraco.Cms.Api.Management.Controllers;
using Umbraco.Cms.Api.Management.Routing;
using Umbraco.Cms.Web.Common.Authorization;

namespace Site17._4.ThemeWorkbench;

[ApiController]
[VersionedApiBackOfficeRoute("theme-workbench")]
[Authorize(AuthorizationPolicies.SectionAccessSettings)]
public sealed class ThemeWorkbenchController : ManagementApiControllerBase
{
    private readonly DesignTokenBuildService _buildService;
    private readonly DesignTokenDocumentStore _documentStore;
    private readonly ILogger<ThemeWorkbenchController> _logger;

    public ThemeWorkbenchController(
        DesignTokenBuildService buildService,
        DesignTokenDocumentStore documentStore,
        ILogger<ThemeWorkbenchController> logger)
    {
        _buildService = buildService;
        _documentStore = documentStore;
        _logger = logger;
    }

    [HttpGet("state")]
    public async Task<ActionResult<ThemeWorkbenchState>> GetState(CancellationToken cancellationToken)
    {
        var document = await _documentStore.GetAsync(cancellationToken);
        return Ok(_buildService.BuildState(document));
    }

    [HttpPost("foundation-primitives")]
    public async Task<ActionResult<ThemeWorkbenchState>> SaveFoundationPrimitive(
        [FromBody] TokenEditorModel model,
        CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            _buildService.UpsertFoundationPrimitive(document, model);
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(_buildService.BuildState(document));
        }
        catch (DuplicatePrimitiveAliasException exception)
        {
            return Conflict(new { message = exception.Message, alias = exception.Alias });
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("semantic-tokens")]
    public async Task<ActionResult<ThemeWorkbenchState>> SaveSemanticToken(
        [FromBody] SemanticTokenEditorModel model,
        CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            _buildService.UpsertSemanticToken(document, model);
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(_buildService.BuildState(document));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("reorder")]
    public async Task<ActionResult<ThemeWorkbenchState>> ReorderTokens(
        [FromBody] TokenReorderModel model,
        CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            _buildService.ReorderTokens(document, model.OrderedPaths);
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(_buildService.BuildState(document));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("foundation-primitives")]
    public async Task<ActionResult<ThemeWorkbenchState>> DeleteFoundationPrimitive(
        [FromQuery] string path,
        [FromQuery] string? id,
        [FromQuery] string? type,
        CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            _buildService.DeleteFoundationPrimitive(document, path, id);
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(_buildService.BuildState(document));
        }
        catch (InvalidOperationException exception)
        {
            LogDeleteLookupFailureIfNeeded("primitive", type, path, id, exception.Message);
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("semantic-tokens")]
    public async Task<ActionResult<ThemeWorkbenchState>> DeleteSemanticToken(
        [FromQuery] string path,
        [FromQuery] string? id,
        [FromQuery] string? type,
        CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            _buildService.DeleteSemanticToken(document, path, id);
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(_buildService.BuildState(document));
        }
        catch (InvalidOperationException exception)
        {
            LogDeleteLookupFailureIfNeeded("semantic", type, path, id, exception.Message);
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("foundation-primitives/delete-check")]
    public async Task<ActionResult<DeleteTokenResult>> GetDeleteCheck(
        [FromQuery] string path,
        [FromQuery] string? id,
        [FromQuery] string? type,
        CancellationToken cancellationToken)
    {
        var document = await _documentStore.GetAsync(cancellationToken);
        var result = _buildService.CanDeleteFoundationPrimitive(document, path, id);
        LogDeleteLookupFailureIfNeeded("primitive", type, path, id, result.Message);
        return Ok(result);
    }

    [HttpGet("semantic-tokens/delete-check")]
    public async Task<ActionResult<DeleteTokenResult>> GetSemanticDeleteCheck(
        [FromQuery] string path,
        [FromQuery] string? id,
        [FromQuery] string? type,
        CancellationToken cancellationToken)
    {
        var document = await _documentStore.GetAsync(cancellationToken);
        var result = _buildService.CanDeleteSemanticToken(document, path, id);
        LogDeleteLookupFailureIfNeeded("semantic", type, path, id, result.Message);
        return Ok(result);
    }

    [HttpPost("import")]
    public async Task<ActionResult<ThemeWorkbenchState>> Import(
        [FromBody] TokenImportModel model,
        CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            document.Json = _buildService.ParseImportJson(model.Json);
            _buildService.SyncTokenOrder(document);
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(_buildService.BuildState(document));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("dtcg/preview")]
    public ActionResult<DtcgImportPreviewResult> PreviewDtcgImport(
        [FromBody] DtcgImportPreviewRequestModel model)
    {
        try
        {
            var preview = _buildService.PreviewDtcgImport(model.Json);
            _logger.LogInformation(
                "DTCG import preview analysed. Format: {DetectedFormat}. Total: {TotalTokenCount}. Supported: {SupportedTokenCount}. Unsupported: {UnsupportedTokenCount}. References: {DetectedReferenceCount}. CanImport: {CanImport}",
                preview.DetectedFormat,
                preview.TotalTokenCount,
                preview.SupportedTokenCount,
                preview.UnsupportedTokenCount,
                preview.DetectedReferenceCount,
                preview.CanImport);
            return Ok(preview);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("dtcg/import")]
    public async Task<ActionResult<DtcgImportResponse>> ImportDtcg(
        [FromBody] DtcgImportRequestModel model,
        CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            var summary = _buildService.ImportDtcgTokens(document, model);
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(new DtcgImportResponse
            {
                State = _buildService.BuildState(document),
                Summary = summary
            });
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("export")]
    public async Task<IActionResult> Export(CancellationToken cancellationToken)
    {
        var json = await _documentStore.GetRawJsonAsync(cancellationToken);
        return File(
            System.Text.Encoding.UTF8.GetBytes(json),
            "application/json",
            "theme-workbench-tokens.json");
    }

    private void LogDeleteLookupFailureIfNeeded(
        string category,
        string? tokenType,
        string path,
        string? id,
        string? message)
    {
        if (!string.Equals(message, DesignTokenBuildService.TokenNotFoundMessage, StringComparison.Ordinal))
        {
            return;
        }

        _logger.LogWarning(
            "Theme Workbench delete lookup failed. Category: {Category}. Type: {TokenType}. Path: {Path}. Id: {Id}.",
            category,
            tokenType ?? string.Empty,
            path,
            id ?? string.Empty);
    }

    [HttpPost("publish")]
    public async Task<ActionResult<ThemeWorkbenchState>> Publish(CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            await _buildService.PublishAsync(document, cancellationToken);
            document.Status = "published";
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(_buildService.BuildState(document));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }
}
