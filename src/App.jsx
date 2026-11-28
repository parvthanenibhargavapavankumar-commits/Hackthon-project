import { useEffect, useState } from "react";

function App() {
  const [bodyMarkup, setBodyMarkup] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadLms() {
      try {
        const response = await fetch("/index-content.html");
        if (!response.ok) {
          throw new Error(`Could not load LMS markup (${response.status})`);
        }

        const html = await response.text();
        const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
        const markup = bodyMatch ? bodyMatch[1] : html;
        const cleanedMarkup = markup
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
          .replace(/<script[^>]*src=[^>]*><\/script>/gi, "");

        if (active) {
          setBodyMarkup(cleanedMarkup);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message);
        }
      }
    }

    loadLms();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!bodyMarkup) {
      return undefined;
    }

    const script = document.createElement("script");
    script.src = "/script.js";
    script.onload = () => {
      if (typeof window.loadSavedUser === "function") {
        window.loadSavedUser();
        window.showRegisterBox();
      }

      const table = document.getElementById("adminAssignmentTable");
      const savedGrades = localStorage.getItem("assignmentGrades");
      if (table && savedGrades) {
        table.innerHTML = savedGrades;
      }
    };

    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, [bodyMarkup]);

  if (error) {
    return <main><h1>Unable to start EduLearn</h1><p>{error}</p></main>;
  }

  return (
    <div
      dangerouslySetInnerHTML={{ __html: bodyMarkup }}
      suppressHydrationWarning
    />
  );
}

export default App;
