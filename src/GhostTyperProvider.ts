import * as vscode from 'vscode';

export class GhostTyperProvider implements vscode.WebviewViewProvider {

    public static readonly viewType = 'ghostTyperView';
    private _view?: vscode.WebviewView;
    
    // THE BRAIN: These variables remember the state even if the sidebar closes
    private _isTyping = false; 
    private _isPaused = false;
    private _isStopped = false;

    constructor(private readonly _extensionUri: vscode.Uri) { }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken,
    ) {
        this._view = webviewView;
        webviewView.webview.options = { enableScripts: true, localResourceRoots: [this._extensionUri] };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                // 1. Handshake: The UI just woke up and is asking for status
                case 'webviewLoaded':
                    webviewView.webview.postMessage({
                        type: 'syncState',
                        isTyping: this._isTyping,
                        isPaused: this._isPaused
                    });
                    break;

                case 'start':
                    this._isTyping = true; // Mark as busy
                    this._isPaused = false;
                    this._isStopped = false;
                    
                    if (data.autoHide) {
                        await vscode.commands.executeCommand('workbench.action.closeSidebar');
                    }
                    if (data.delay > 0) {
                        vscode.window.setStatusBarMessage(`Ghost Typer starting in ${data.delay}s...`, data.delay * 1000);
                        await new Promise(r => setTimeout(r, data.delay * 1000));
                    }

                    await this.typeCode(data.text, data.speed, data.typos, data.mode);
                    
                    // Mark as finished
                    this._isTyping = false;
                    this._isPaused = false;
                    if (this._view) this._view.webview.postMessage({ type: 'finished' });
                    break;

                case 'pause': this._isPaused = true; break;
                case 'resume': this._isPaused = false; break;
                case 'stop': 
                    this._isStopped = true; 
                    this._isPaused = false;
                    this._isTyping = false;
                    break;
            }
        });
    }

    private async typeCode(text: string, speedVal: number, typosEnabled: boolean, mode: string) {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('Open a file first!');
            return;
        }

        const keys = "abcdefghijklmnopqrstuvwxyz1234567890-=[];',./";
        let i = 0;

        if (mode === 'turbo') {
            const chunkSize = 20; 
            while (i < text.length) {
                if (this._isStopped) break;
                while (this._isPaused) { if (this._isStopped) break; await new Promise(r => setTimeout(r, 100)); }

                const end = Math.min(i + chunkSize, text.length);
                const chunk = text.substring(i, end);
                await editor.edit(b => b.insert(editor.selection.active, chunk));
                editor.revealRange(new vscode.Range(editor.selection.active, editor.selection.active));
                i += chunkSize;
                if (speedVal > 0) await new Promise(r => setTimeout(r, speedVal));
            }
        } else {
            while (i < text.length) {
                if (this._isStopped) break;
                while (this._isPaused) { if (this._isStopped) break; await new Promise(r => setTimeout(r, 100)); }

                const char = text[i];
                if (typosEnabled && Math.random() < 0.05 && char.trim().length > 0) {
                    const wrongChar = keys.charAt(Math.floor(Math.random() * keys.length));
                    await editor.edit(b => b.insert(editor.selection.active, wrongChar));
                    await new Promise(r => setTimeout(r, speedVal * 2 + 50)); 
                    await editor.edit(b => b.delete(new vscode.Range(editor.selection.active.translate(0, -1), editor.selection.active)));
                    await new Promise(r => setTimeout(r, speedVal + 30));
                }
                const variance = speedVal * 0.4; 
                const randomDelay = Math.max(5, speedVal + (Math.random() * variance * 2 - variance));
                await new Promise(r => setTimeout(r, randomDelay));
                await editor.edit(b => b.insert(editor.selection.active, char));
                if (char === '\n') await new Promise(r => setTimeout(r, speedVal * 3));
                if (i % 5 === 0) editor.revealRange(new vscode.Range(editor.selection.active, editor.selection.active));
                i++;
            }
        }
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <style>
                body { font-family: var(--vscode-font-family); padding: 10px; color: var(--vscode-editor-foreground); }
                textarea { width: 100%; height: 150px; background: var(--vscode-input-background); color: var(--vscode-input-foreground); border: 1px solid var(--vscode-input-border); margin-bottom: 10px; }
                .btn-group { display: flex; gap: 5px; margin-top: 10px; }
                button { flex: 1; padding: 8px; background: var(--vscode-button-background); color: var(--vscode-button-foreground); border: none; cursor: pointer; }
                button:hover { background: var(--vscode-button-hoverBackground); }
                button:disabled { opacity: 0.5; cursor: not-allowed; }
                #stopBtn { background-color: #d9534f; }
                #stopBtn:hover { background-color: #c9302c; }
                .controls { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px;}
                .checkbox-container { display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; font-size: 0.9em;}
                .setting-row { display: flex; justify-content: space-between; align-items: center; }
                .setting-row input[type="number"] { width: 50px; background: var(--vscode-input-background); color: var(--vscode-input-foreground); border: 1px solid var(--vscode-input-border); }
                .mode-switch { display: flex; background: var(--vscode-widget-shadow); padding: 2px; border-radius: 5px; }
                .mode-switch label { flex: 1; text-align: center; padding: 5px; cursor: pointer; border-radius: 3px; font-size: 0.9em;}
                .mode-switch input { display: none; }
                .mode-switch input:checked + span { background: var(--vscode-button-background); color: white; display: block; border-radius: 3px; padding: 2px;}
                .mode-label { display: block; width: 100%; height: 100%; padding: 4px 0;}
            </style>
        </head>
        <body>
            <h3>Ghost Typer 👻</h3>
            <textarea id="codeSource" placeholder="Paste formatted code here..."></textarea>
            
            <div class="controls">
                <div class="mode-switch">
                    <label><input type="radio" name="mode" value="human" checked><span class="mode-label">Human</span></label>
                    <label><input type="radio" name="mode" value="turbo"><span class="mode-label">Turbo</span></label>
                </div>
                <div class="setting-row">
                    <label>Speed (<span id="val">20</span>ms)</label>
                    <input type="range" id="speed" min="0" max="100" value="20" style="width:100px">
                </div>
                <div class="setting-row">
                    <label>Start Delay (sec)</label>
                    <input type="number" id="delayInput" value="5" min="0">
                </div>
                <div class="checkbox-container">
                    <input type="checkbox" id="autoHide" checked>
                    <label for="autoHide">Auto-Close Sidebar</label>
                </div>
                <div class="checkbox-container">
                    <input type="checkbox" id="typoCheck">
                    <label for="typoCheck">Human Typos</label>
                </div>
            </div>

            <button id="startBtn">Start</button>
            <div class="btn-group">
                <button id="pauseBtn" disabled>Pause</button>
                <button id="resumeBtn" disabled>Resume</button>
                <button id="stopBtn" disabled>Stop</button>
            </div>

            <script>
                const vscode = acquireVsCodeApi();
                
                // Elements
                const startBtn = document.getElementById('startBtn');
                const pauseBtn = document.getElementById('pauseBtn');
                const resumeBtn = document.getElementById('resumeBtn');
                const stopBtn = document.getElementById('stopBtn');
                const slider = document.getElementById('speed');
                const val = document.getElementById('val');
                const textarea = document.getElementById('codeSource');
                const typoCheck = document.getElementById('typoCheck');
                const autoHideCheck = document.getElementById('autoHide');
                const delayInput = document.getElementById('delayInput');
                const modeRadios = document.getElementsByName('mode');

                slider.oninput = () => val.innerText = slider.value;

                // 1. Send "I am ready" message immediately on load
                vscode.postMessage({ type: 'webviewLoaded' });

                // 2. Listen for "Sync" message from Brain
                window.addEventListener('message', event => {
                    const msg = event.data;
                    
                    if (msg.type === 'syncState') {
                        // The brain told us the current state! Update UI.
                        if (msg.isTyping) {
                            startBtn.disabled = true;
                            textarea.disabled = true;
                            stopBtn.disabled = false;
                            
                            if (msg.isPaused) {
                                pauseBtn.disabled = true;
                                resumeBtn.disabled = false;
                                startBtn.innerText = "Paused...";
                            } else {
                                pauseBtn.disabled = false;
                                resumeBtn.disabled = true;
                                startBtn.innerText = "Typing...";
                            }
                        } else {
                            // We are IDLE
                            resetUI();
                        }
                    } 
                    
                    else if (msg.type === 'finished') {
                        resetUI();
                    }
                });

                startBtn.addEventListener('click', () => {
                    let selectedMode = 'human';
                    for(const r of modeRadios) { if(r.checked) selectedMode = r.value; }
                    
                    vscode.postMessage({ 
                        type: 'start', 
                        text: textarea.value, 
                        speed: parseInt(slider.value), 
                        typos: typoCheck.checked,
                        mode: selectedMode,
                        autoHide: autoHideCheck.checked,
                        delay: parseInt(delayInput.value)
                    });
                    
                    if (!autoHideCheck.checked) {
                        startBtn.disabled = true;
                        textarea.disabled = true;
                        pauseBtn.disabled = false;
                        stopBtn.disabled = false;
                        resumeBtn.disabled = true;
                    }
                });

                pauseBtn.addEventListener('click', () => {
                    vscode.postMessage({ type: 'pause' });
                    pauseBtn.disabled = true;
                    resumeBtn.disabled = false;
                    startBtn.innerText = "Paused...";
                });

                resumeBtn.addEventListener('click', () => {
                    vscode.postMessage({ type: 'resume' });
                    pauseBtn.disabled = false;
                    resumeBtn.disabled = true;
                    startBtn.innerText = "Typing...";
                });

                stopBtn.addEventListener('click', () => {
                    vscode.postMessage({ type: 'stop' });
                    resetUI();
                });

                function resetUI() {
                    startBtn.disabled = false;
                    startBtn.innerText = "Start";
                    textarea.disabled = false;
                    pauseBtn.disabled = true;
                    resumeBtn.disabled = true;
                    stopBtn.disabled = true;
                }
            </script>
        </body>
        </html>`;
    }
}