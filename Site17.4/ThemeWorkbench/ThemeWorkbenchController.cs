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

    public ThemeWorkbenchController(
        DesignTokenBuildService buildService,
        DesignTokenDocumentStore documentStore)
    {
        _buildService = buildService;
        _documentStore = documentStore;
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
        CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            _buildService.DeleteFoundationPrimitive(document, path);
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(_buildService.BuildState(document));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("semantic-tokens")]
    public async Task<ActionResult<ThemeWorkbenchState>> DeleteSemanticToken(
        [FromQuery] string path,
        CancellationToken cancellationToken)
    {
        try
        {
            var document = await _documentStore.GetAsync(cancellationToken);
            _buildService.DeleteSemanticToken(document, path);
            await _documentStore.SaveAsync(document, cancellationToken);
            return Ok(_buildService.BuildState(document));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("foundation-primitives/delete-check")]
    public async Task<ActionResult<DeleteTokenResult>> GetDeleteCheck(
        [FromQuery] string path,
        CancellationToken cancellationToken)
    {
        var document = await _documentStore.GetAsync(cancellationToken);
        return Ok(_buildService.CanDeleteFoundationPrimitive(document, path));
    }

    [HttpGet("semantic-tokens/delete-check")]
    public async Task<ActionResult<DeleteTokenResult>> GetSemanticDeleteCheck(
        [FromQuery] string path,
        CancellationToken cancellationToken)
    {
        var document = await _documentStore.GetAsync(cancellationToken);
        return Ok(_buildService.CanDeleteSemanticToken(document, path));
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

    [HttpGet("export")]
    public async Task<IActionResult> Export(CancellationToken cancellationToken)
    {
        var json = await _documentStore.GetRawJsonAsync(cancellationToken);
        return File(
            System.Text.Encoding.UTF8.GetBytes(json),
            "application/json",
            "theme-workbench-tokens.json");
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
