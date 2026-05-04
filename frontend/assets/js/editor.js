export function initMonacoEditor(containerId, defaultValue) {
    return new Promise((resolve) => {
        require.config({ paths: { 'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' }});
        require(['vs/editor/editor.main'], function () {
            const editor = monaco.editor.create(document.getElementById(containerId), {
                value: defaultValue,
                language: 'html',
                theme: 'vs', // Light theme
                automaticLayout: true,
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', monospace",
                scrollBeyondLastLine: false,
                roundedSelection: false,
                padding: { top: 16 }
            });
            resolve(editor);
        });
    });
}
