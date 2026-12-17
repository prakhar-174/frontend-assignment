Project: redesign of the "All work" screen (frontend intern assignment).
Stack: React + Vite, JavaScript, plain CSS with CSS variables. No UI kit, router or state library. Ask before adding any dependency.
Data: public/data/*.json. "Today" is the `today` field in work-items.json, never new Date().
Statuses: todo, in_progress, client_review, blocked, done. A job is overdue when status != done and due < today.
Must: laptop and phone; light and dark; working filters; normal, empty and 5x states. Drop no information the person needs.
Consistency: all spacing, type sizes and colours come from tokens in one CSS file.
Never use dangerouslySetInnerHTML.
Work one phase at a time. Start each phase with a short plan, wait for my approval, and stop when the phase is done. Make small commits with honest messages. Never squash or rewrite history. Do not push unless I ask.