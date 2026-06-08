import { Route, Routes } from "react-router-dom";
import CreateNotePage from "./pages/CreateNotePage";
import EditNotePage from "./pages/EditNotePage";
import NoteDetailPage from "./pages/NoteDetailPage";
import NotesListPage from "./pages/NotesListPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <div className="app-shell">
      <header>
        <h1>Notes Demonstrator</h1>
        <p>Create, browse, edit, and delete personal notes.</p>
      </header>
      <Routes>
        <Route path="/" element={<NotesListPage />} />
        <Route path="/notes/new" element={<CreateNotePage />} />
        <Route path="/notes/:noteId" element={<NoteDetailPage />} />
        <Route path="/notes/:noteId/edit" element={<EditNotePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}
