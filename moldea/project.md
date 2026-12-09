# Release Brief

Release Brief turns release notes into concise updates for product and engineering teams. It is a Node.js command-line application powered by the OpenAI Responses API.

The note-summarizer returns exactly one concise sentence of plain text, preserving the supplied note's main outcome and next step without adding facts.

The CLI joins its positional arguments into one release note and prints the summary to standard output. If the note is empty, the CLI prints usage and exits with status 1. Notes and summaries are not persisted by the application, and response storage is disabled in the API request.

## Agent

The [note summarizer](agents/note-summarizer/description.md) owns release-note summarization. Its [canonical instruction](agents/note-summarizer/instruction.md) defines the response behavior and is loaded by the application for every request.
