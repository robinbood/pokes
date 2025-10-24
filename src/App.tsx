import "./index.css";
import React, { useState, useEffect } from "react";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { notesRpc, type Note } from "./shared/contract";

// Create the ORPC client
const client = createORPCClient(notesRpc, new RPCLink({
  url: "http://localhost:3001/rpc",
}));

export function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // Fetch notes on component mount
  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    setError("");
    try {
      const fetchedNotes = await client.getNotes();
      setNotes(fetchedNotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch notes");
    }
    setLoading(false);
  };

  const addNote = async () => {
    if (!newNote.trim()) return;

    setLoading(true);
    setError("");
    try {
      const addedNote = await client.addNote(newNote);
      setNotes((prev) => [...prev, addedNote]);
      setNewNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add note");
    }
    setLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addNote();
    }
  };

  return (
    <div className="app">
      <h1>Notes App</h1>

      <div className="add-note-container">
        <input
          type="text"
          placeholder="Enter a new note..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          onKeyDown={handleKeyPress}
          className="note-input"
        />
        <button
          onClick={addNote}
          className="add-button"
          disabled={loading}
        >
          {loading ? "Adding..." : "Add Note"}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="notes-section">
        <h2>Notes ({notes.length})</h2>
        {loading && notes.length === 0 ? (
          <div className="loading">Loading notes...</div>
        ) : notes.length === 0 ? (
          <div className="no-notes">No notes yet. Add your first note above!</div>
        ) : (
          <div className="notes-list">
            {notes.map((note, index) => (
              <div key={index} className="note-card">
                <p className="note-content">{note.content}</p>
                <p className="note-date">
                  {new Date(note.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
