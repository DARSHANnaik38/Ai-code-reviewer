import { useState } from "react";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function App() {
  const [code, setCode] = useState(
    '// Now type "sout" or "int"...\npublic class MyClass {\n    public static void main(String args[]) {\n      \n    }\n}'
  );
  const [review, setReview] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleEditorDidMount(editor, monaco) {
    monaco.languages.registerCompletionItemProvider("java", {
      provideCompletionItems: function (model, position) {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        // --- THIS IS THE FIX ---
        // Create a suggestion array, but it will only be returned if conditions are met.
        const suggestions = [
          {
            label: "sout",
            kind: monaco.languages.CompletionItemKind.Snippet,
            documentation: "Prints to the standard output stream",
            insertText: "System.out.println(${1});",
            insertTextRules:
              monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
          },
        ];

        // Return our custom snippets *only* if the user is typing a word that matches a snippet's label.
        // Otherwise, return an empty list to allow default suggestions to appear.
        if (word.word === "sout") {
          return { suggestions: suggestions };
        }

        return { suggestions: [] }; // Return empty array when no custom snippets match
      },
    });
  }

  const handleReview = async () => {
    // ... (handleReview function remains unchanged)
    setIsLoading(true);
    setReview("");
    const eventSource = new EventSource(
      `http://localhost:8080/api/review?code=${encodeURIComponent(code)}`
    );
    eventSource.onmessage = (event) => {
      if (event.data === "[DONE]") {
        setIsLoading(false);
        eventSource.close();
      } else {
        setReview((prev) => prev + JSON.parse(event.data));
      }
    };
    eventSource.onerror = (error) => {
      console.error("Error with streaming connection:", error);
      setReview("## Error\n\nFailed to get review...");
      setIsLoading(false);
      eventSource.close();
    };
  };

  return (
    <div className="container">
      {/* Input Panel - No Changes Here */}
      <div className="panel input-panel">
        <h1>AI Code Reviewer 🤖</h1>
        <p>
          Paste your Java code below and get an instant, AI-powered review on
          performance, best practices, and potential bugs.
        </p>
        <div className="code-input-container">
          <Editor
            height="100%"
            language="java"
            theme="vs-dark"
            value={code}
            onChange={(value) => setCode(value || "")}
            onMount={handleEditorDidMount}
            options={{
              minimap: { enabled: false },
              fontSize: 16,
              wordWrap: "on",
            }}
          />
        </div>
        <button
          className="review-button"
          onClick={handleReview}
          disabled={isLoading || !code}
        >
          {isLoading ? "Analyzing..." : "Review My Code"}
        </button>
      </div>

      {/* Output Panel - No Changes Here */}
      <div className="panel output-panel">
        <h2>Review Result</h2>
        <div className="review-output-container">
          {isLoading && !review && (
            <div className="output-placeholder">
              <span>🧠</span> Analyzing your code...
            </div>
          )}
          {review && (
            <div className="review-output">
              <ReactMarkdown>{review}</ReactMarkdown>
            </div>
          )}
          {!isLoading && !review && (
            <div className="output-placeholder">
              Your code review will appear here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
