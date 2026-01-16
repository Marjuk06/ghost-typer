"use strict";var w=Object.create;var v=Object.defineProperty;var f=Object.getOwnPropertyDescriptor;var x=Object.getOwnPropertyNames;var k=Object.getPrototypeOf,B=Object.prototype.hasOwnProperty;var T=(t,e)=>{for(var a in e)v(t,a,{get:e[a],enumerable:!0})},h=(t,e,a,c)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of x(e))!B.call(t,s)&&s!==a&&v(t,s,{get:()=>e[s],enumerable:!(c=f(e,s))||c.enumerable});return t};var g=(t,e,a)=>(a=t!=null?w(k(t)):{},h(e||!t||!t.__esModule?v(a,"default",{value:t,enumerable:!0}):a,t)),_=t=>h(v({},"__esModule",{value:!0}),t);var I={};T(I,{activate:()=>P,deactivate:()=>S});module.exports=_(I);var y=g(require("vscode"));var n=g(require("vscode")),l=class{constructor(e){this._extensionUri=e}static viewType="ghostTyperView";_view;_isTyping=!1;_isPaused=!1;_isStopped=!1;resolveWebviewView(e,a,c){this._view=e,e.webview.options={enableScripts:!0,localResourceRoots:[this._extensionUri]},e.webview.html=this._getHtmlForWebview(e.webview),e.webview.onDidReceiveMessage(async s=>{switch(s.type){case"webviewLoaded":e.webview.postMessage({type:"syncState",isTyping:this._isTyping,isPaused:this._isPaused});break;case"start":this._isTyping=!0,this._isPaused=!1,this._isStopped=!1,s.autoHide&&await n.commands.executeCommand("workbench.action.closeSidebar"),s.delay>0&&(n.window.setStatusBarMessage(`Ghost Typer starting in ${s.delay}s...`,s.delay*1e3),await new Promise(i=>setTimeout(i,s.delay*1e3))),await this.typeCode(s.text,s.speed,s.typos,s.mode),this._isTyping=!1,this._isPaused=!1,this._view&&this._view.webview.postMessage({type:"finished"});break;case"pause":this._isPaused=!0;break;case"resume":this._isPaused=!1;break;case"stop":this._isStopped=!0,this._isPaused=!1,this._isTyping=!1;break}})}async typeCode(e,a,c,s){let i=n.window.activeTextEditor;if(!i){n.window.showErrorMessage("Open a file first!");return}let b="abcdefghijklmnopqrstuvwxyz1234567890-=[];',./",d=0;if(s==="turbo")for(;d<e.length&&!this._isStopped;){for(;this._isPaused&&!this._isStopped;)await new Promise(o=>setTimeout(o,100));let p=Math.min(d+20,e.length),m=e.substring(d,p);await i.edit(o=>o.insert(i.selection.active,m)),i.revealRange(new n.Range(i.selection.active,i.selection.active)),d+=20,a>0&&await new Promise(o=>setTimeout(o,a))}else for(;d<e.length&&!this._isStopped;){for(;this._isPaused&&!this._isStopped;)await new Promise(o=>setTimeout(o,100));let u=e[d];if(c&&Math.random()<.05&&u.trim().length>0){let o=b.charAt(Math.floor(Math.random()*b.length));await i.edit(r=>r.insert(i.selection.active,o)),await new Promise(r=>setTimeout(r,a*2+50)),await i.edit(r=>r.delete(new n.Range(i.selection.active.translate(0,-1),i.selection.active))),await new Promise(r=>setTimeout(r,a+30))}let p=a*.4,m=Math.max(5,a+(Math.random()*p*2-p));await new Promise(o=>setTimeout(o,m)),await i.edit(o=>o.insert(i.selection.active,u)),u===`
`&&await new Promise(o=>setTimeout(o,a*3)),d%5===0&&i.revealRange(new n.Range(i.selection.active,i.selection.active)),d++}}_getHtmlForWebview(e){return`<!DOCTYPE html>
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
            <h3>Ghost Typer \u{1F47B}</h3>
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
        </html>`}};function P(t){let e=new l(t.extensionUri);t.subscriptions.push(y.window.registerWebviewViewProvider(l.viewType,e))}function S(){}0&&(module.exports={activate,deactivate});
