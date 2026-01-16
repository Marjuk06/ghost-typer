import * as vscode from 'vscode';
import { GhostTyperProvider } from './GhostTyperProvider';

export function activate(context: vscode.ExtensionContext) {
    const provider = new GhostTyperProvider(context.extensionUri);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(GhostTyperProvider.viewType, provider)
    );
}

export function deactivate() {}