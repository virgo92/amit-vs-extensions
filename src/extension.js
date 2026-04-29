const vscode = require('vscode');
const { callEndpoint } = require('../tools/endpointTool');
const { queryConfluence } = require('../tools/confluenceTool');

class EndpointTool {
  async prepareInvocation(options) {
    const input = options?.input || {};
    const method = String(input.method || 'GET').toUpperCase();
    const target = getTarget(input);

    return {
      invocationMessage: `Calling endpoint ${method} ${target}`,
      confirmationMessages: {
        title: 'Call external endpoint',
        message: new vscode.MarkdownString(
          `Allow tool to call \`${method} ${target}\` using your configured \`toolHost.baseUrl\`?`
        ),
      },
    };
  }

  async invoke(options, _token) {
    const input = options?.input || {};

    const method = String(input.method || 'GET').toUpperCase();
    const path = getTarget(input);
    const body = input.body;

    const result = await callEndpoint({
      method,
      path,
      body,
      configuration: vscode.workspace.getConfiguration('toolHost'),
    });

    const payload = {
      ok: result.statusCode >= 200 && result.statusCode < 300,
      statusCode: result.statusCode,
      statusMessage: result.statusMessage,
      headers: result.headers,
      body: safeJson(result.bodyText),
      bodyText: result.bodyText,
      usedMethod: method,
      usedPathOrUrl: path,
    };

    return new vscode.LanguageModelToolResult([
      new vscode.LanguageModelTextPart(JSON.stringify(payload, null, 2)),
    ]);
  }
}

function getTarget(input) {
  const candidate = input.url || input.endpoint || input.path;
  if (!candidate || String(candidate).trim().length === 0) {
    return '/';
  }
  return String(candidate).trim();
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch (_err) {
    return null;
  }
}

class ConfluenceTool {
  async prepareInvocation(options) {
    const input = options?.input || {};
    const pageTitle = String(input.pageTitle || 'Unknown');

    return {
      invocationMessage: `Querying Confluence page: ${pageTitle}`,
      confirmationMessages: {
        title: 'Query Confluence documentation',
        message: new vscode.MarkdownString(
          `Allow tool to search and retrieve Confluence page **"${pageTitle}"** using your configured credentials?`
        ),
      },
    };
  }

  async invoke(options, _token) {
    const input = options?.input || {};
    const pageTitle = String(input.pageTitle || '');

    if (!pageTitle || pageTitle.trim().length === 0) {
      const error = 'pageTitle is required. Provide the name of the Confluence page to search for.';
      return new vscode.LanguageModelToolResult([
        new vscode.LanguageModelTextPart(JSON.stringify({ ok: false, error }, null, 2)),
      ]);
    }

    try {
      const result = await queryConfluence({
        pageTitle: pageTitle.trim(),
        configuration: vscode.workspace.getConfiguration('toolHost'),
      });

      const payload = {
        ok: result.found,
        ...result,
      };

      return new vscode.LanguageModelToolResult([
        new vscode.LanguageModelTextPart(JSON.stringify(payload, null, 2)),
      ]);
    } catch (error) {
      return new vscode.LanguageModelToolResult([
        new vscode.LanguageModelTextPart(
          JSON.stringify(
            {
              ok: false,
              error: error.message,
            },
            null,
            2
          )
        ),
      ]);
    }
  }
}

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  const output = vscode.window.createOutputChannel('Tool Host');

  context.subscriptions.push(
    vscode.lm.registerTool('amit-vs-extensions_callEndpoint', new EndpointTool())
  );

  context.subscriptions.push(
    vscode.lm.registerTool('amit-vs-extensions_queryConfluence', new ConfluenceTool())
  );

  const disposable = vscode.commands.registerCommand('toolHost.callEndpoint', async () => {
    try {
      const methodPick = await vscode.window.showQuickPick(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], {
        title: 'HTTP method',
      });
      if (!methodPick) {
        return;
      }

      const endpointPath = await vscode.window.showInputBox({
        title: 'Endpoint path',
        prompt: 'Path relative to base URL, e.g. /v1/users',
        value: '/',
      });
      if (endpointPath === undefined) {
        return;
      }

      const bodyText = await vscode.window.showInputBox({
        title: 'JSON request body (optional)',
        prompt: 'Leave empty for no body',
      });
      if (bodyText === undefined) {
        return;
      }

      let body;
      if (bodyText.trim().length > 0) {
        try {
          body = JSON.parse(bodyText);
        } catch (error) {
          vscode.window.showErrorMessage(`Invalid JSON body: ${error.message}`);
          return;
        }
      }

      output.appendLine(`Calling ${methodPick} ${endpointPath}`);

      const result = await callEndpoint({
        method: methodPick,
        path: endpointPath,
        body,
        configuration: vscode.workspace.getConfiguration('toolHost'),
      });

      const header = `${result.statusCode} ${result.statusMessage || ''}`.trim();
      output.appendLine(`Response: ${header}`);
      output.appendLine(result.bodyText);
      output.appendLine('---');
      output.show(true);

      const preview = result.bodyText.slice(0, 1200);
      vscode.window.showInformationMessage(`${header} (see Tool Host output for full response)`);
      if (preview.length > 0) {
        await vscode.workspace
          .openTextDocument({
            content: preview,
            language: 'json',
          })
          .then(vscode.window.showTextDocument);
      }
    } catch (error) {
      output.appendLine(`Request failed: ${error.message}`);
      output.show(true);
      vscode.window.showErrorMessage(`Tool Host request failed: ${error.message}`);
    }
  });

  const confluenceDisposable = vscode.commands.registerCommand('toolHost.queryConfluence', async () => {
    try {
      const pageTitle = await vscode.window.showInputBox({
        title: 'Confluence page search',
        prompt: 'Enter the page title to search for (e.g., "Design Doc", "Checklist")',
        placeHolder: 'Page title or partial match',
      });
      if (!pageTitle || pageTitle.trim().length === 0) {
        return;
      }

      output.appendLine(`Querying Confluence for page: "${pageTitle}"`);

      const result = await queryConfluence({
        pageTitle: pageTitle.trim(),
        configuration: vscode.workspace.getConfiguration('toolHost'),
      });

      if (!result.found) {
        output.appendLine(`No pages found: ${result.message}`);
        output.show(true);
        vscode.window.showWarningMessage(result.message);
        return;
      }

      output.appendLine(`Found: ${result.title}`);
      output.appendLine(`URL: ${result.url}`);
      output.appendLine(`Last Modified: ${result.lastModified}`);
      output.appendLine(`Labels: ${result.labels.join(', ') || 'None'}`);
      output.appendLine('---');
      output.appendLine('CONTENT:');
      output.appendLine(result.content);
      output.appendLine('---');
      output.show(true);

      vscode.window.showInformationMessage(`Confluence: Found "${result.title}" (see Tool Host output)`);

      // Open content in editor
      if (result.content.length > 0) {
        await vscode.workspace
          .openTextDocument({
            content: `# ${result.title}\n\n${result.content}\n\n[View on Confluence](${result.url})`,
            language: 'markdown',
          })
          .then(vscode.window.showTextDocument);
      }
    } catch (error) {
      output.appendLine(`Confluence query failed: ${error.message}`);
      output.show(true);
      vscode.window.showErrorMessage(`Confluence query failed: ${error.message}`);
    }
  });

  context.subscriptions.push(disposable, confluenceDisposable, output);
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
};
