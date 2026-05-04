import { checkAuthState, logout } from './auth.js';
import { initMonacoEditor } from './editor.js';
import { generateFigmaData } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Check Auth State
    checkAuthState((userState) => {
        if (!userState) {
            window.location.href = './index.html';
        } else {
            document.getElementById('user-name').innerText = userState.user.displayName;
        }
    });

    document.getElementById('logout-btn').addEventListener('click', async () => {
        await logout();
        window.location.href = './index.html';
    });

    // 2. Init Monaco Editor
    const defaultCode = `<div class="card">\n  <h2>Hello Figma</h2>\n  <p>Convert this code to Figma layers using our AI Engine.</p>\n</div>`;
    const editor = await initMonacoEditor('monaco-editor', defaultCode);

    // 3. Handle Generate Button
    const generateBtn = document.getElementById('generate-btn');
    let generatedJsonString = ""; // Store for copy button

    generateBtn.addEventListener('click', async () => {
        const code = editor.getValue();
        if(!code.trim()) return alert("Please enter some HTML/CSS code.");

        generateBtn.classList.add('loading');
        generateBtn.innerText = "Generating with Gemini...";

        const guidelineContent = document.getElementById('tab-guideline');
        const jsonContent = document.getElementById('tab-json');
        
        try {
            const aiData = await generateFigmaData(code);
            
            // 1. Render Guideline
            let formattedGuideline = aiData.text_guideline
                .replace(/\n\n/g, '</p><p>')
                .replace(/\n/g, '<br>')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                
            guidelineContent.innerHTML = `<div style="color: var(--text-primary); line-height: 1.6;"><p>${formattedGuideline}</p></div>`;

            // 2. Render JSON
            jsonContent.querySelector('.placeholder').style.display = 'none';
            document.getElementById('copy-json-btn').style.display = 'inline-flex';
            
            // Remove previous code if exists
            const existingPre = jsonContent.querySelector('pre');
            if(existingPre) existingPre.remove();

            generatedJsonString = JSON.stringify(aiData.figma_nodes, null, 2);

            const pre = document.createElement('pre');
            pre.style.color = "var(--text-secondary)";
            pre.style.whiteSpace = "pre-wrap";
            pre.innerText = generatedJsonString;
            jsonContent.insertBefore(pre, document.getElementById('copy-json-btn'));

            // Auto-switch to Guideline tab to show result
            document.querySelector('.tab-btn[data-tab="guideline"]').click();

        } catch (error) {
            console.error("Generation Error:", error);
            alert("Error generating data: " + error.message);
        } finally {
            generateBtn.classList.remove('loading');
            generateBtn.innerText = "Generate Figma Data";
        }
    });

    // Copy JSON Button
    const copyBtn = document.getElementById('copy-json-btn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (generatedJsonString) {
                navigator.clipboard.writeText(generatedJsonString).then(() => {
                    const originalText = copyBtn.innerText;
                    copyBtn.innerText = "Copied!";
                    setTimeout(() => { copyBtn.innerText = originalText; }, 2000);
                }).catch(err => {
                    console.error('Failed to copy: ', err);
                    alert("Failed to copy JSON.");
                });
            }
        });
    }

    // 4. Tab Switching Logic
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tabId = btn.getAttribute('data-tab');
            document.getElementById('tab-guideline').style.display = tabId === 'guideline' ? 'block' : 'none';
            document.getElementById('tab-json').style.display = tabId === 'json' ? 'block' : 'none';
        });
    });
});
