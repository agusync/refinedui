export interface ComponentMeta {
  slug: string;
  tab: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
}

export const COMPONENTS_META: Record<string, ComponentMeta> = {
  "add-menu-1": {
    "slug": "add-menu-1",
    "tab": "composers",
    "title": "Add Menu 1",
    "description": "The composer's + menu: suggestions (upload, skills and models, tag someone, apps) and places to browse, in labelled groups. The AI Prompt Composer's + menu, on its own.",
    "category": "Composer menus",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "ai-assistant-card-1": {
    "slug": "ai-assistant-card-1",
    "tab": "ai",
    "title": "AI Assistant Card 1",
    "description": "An AI assistant as a card: a gradient avatar, its name and status, buttons to chat with it or open it, and a line or two about what it does. For agent directories and an AI workspace's home.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "ai-assisted-table-1": {
    "slug": "ai-assisted-table-1",
    "tab": "tables",
    "title": "AI-Assisted Table 1",
    "description": "A data table where every row can be explained by AI. Each row ends with Explain and Copy; Explain opens an AI explanation right under the row, streaming in word by word, with an optional image beside it.",
    "category": "Tables",
    "tags": [
      "Tables",
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Light · Dark"
    ]
  },
  "ai-explanation": {
    "slug": "ai-explanation",
    "tab": "ai",
    "title": "AI Explanation",
    "description": "A card that explains something with AI: a sparkle tile, the title and a status pill, the explanation, and a box to ask more. Each follow-up shows your question, then the answer streams in under it.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "ai-prompt-composer-1": {
    "slug": "ai-prompt-composer-1",
    "tab": "composers",
    "title": "AI Prompt Composer 1",
    "description": "Where people ask your agents for things: a text box that grows, @mentions for agents and people, Skills, Model Fusion to answer with several models at once, dictation with a live waveform, and Send. Tab fills in the example.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "ai-prompt-composer-2": {
    "slug": "ai-prompt-composer-2",
    "tab": "composers",
    "title": "AI Prompt Composer 2",
    "description": "A roomy prompt box: the agent's orb beside a growing text box with an example, then + and @, the apps the agent can read from, an effort picker, voice mode, dictation and Send.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Composer",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "ai-prompt-composer-3": {
    "slug": "ai-prompt-composer-3",
    "tab": "composers",
    "title": "AI Prompt Composer 3",
    "description": "A slim prompt box with its tools underneath: the orb, the text and Send in the box; under it +, @, the connected apps, Skills, an effort picker, voice mode and dictation.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Composer",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "ai-suggested-redline": {
    "slug": "ai-suggested-redline",
    "tab": "ai",
    "title": "AI Suggested Redline",
    "description": "AI-suggested edits to a document, one paragraph at a time. The original shows what changes in red and the suggestion shows the new words in green. Accept it, reject it to keep the original, edit it inline, or move on to the next one.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "ai-suggestion-cards": {
    "slug": "ai-suggestion-cards",
    "tab": "ai",
    "title": "AI Suggestion Cards",
    "description": "A stack of AI-drafted suggestions people can accept, dismiss, copy, regenerate and browse. Text streams in as the model writes it, every action has a shortcut, and a scripted story demo shows it off until someone takes over.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "appearance-switch": {
    "slug": "appearance-switch",
    "tab": "settings",
    "title": "Appearance Switch",
    "description": "Light, Dark or System as three small icons on a track, with a thumb that slides to the one you pick. System follows the device.",
    "category": "Settings",
    "tags": [
      "Settings",
      "Theme",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "application-card-1": {
    "slug": "application-card-1",
    "tab": "cards",
    "title": "Application Card 1",
    "description": "An app or integration as a card: its logo, name and a status pill, an arrow, and a line or two about it. For integration directories, connected-app settings and an agent's tools.",
    "category": "Cards",
    "tags": [
      "Cards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "avatar-stack-small": {
    "slug": "avatar-stack-small",
    "tab": "controls",
    "title": "Avatar Stack Small",
    "description": "Small overlapping avatars. Point at one and it grows and steps out of the stack with its name above it; the rest fold into a +N chip.",
    "category": "Avatars",
    "tags": [
      "Avatars",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "basic-code-block": {
    "slug": "basic-code-block",
    "tab": "code",
    "title": "Basic Code Block",
    "description": "Code with colour: keywords, names, strings, tags and functions each in their own colour, line numbers down the left and Copy in the corner. Long lines scroll or wrap, and lines can be highlighted.",
    "category": "AI patterns",
    "tags": [
      "Code",
      "Syntax colours",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "clock-wall": {
    "slug": "clock-wall",
    "tab": "productivity",
    "title": "Clock Wall",
    "description": "Your team's places and their time, ticking. Point at a row to see how far it is from you, and press any row to switch every clock between 12-hour and 24-hour time.",
    "category": "Clocks",
    "tags": [
      "Clocks",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "code-block-2": {
    "slug": "code-block-2",
    "tab": "code",
    "title": "Code Block 2",
    "description": "An install command with a tab for each package manager (pnpm, npm, yarn, bun), Copy, and the command in colour. Pick a manager once and every block on the page follows.",
    "category": "AI patterns",
    "tags": [
      "Code",
      "Install",
      "Tabs",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "code-window-1": {
    "slug": "code-window-1",
    "tab": "code",
    "title": "Code Window 1",
    "description": "A titled code snippet with Copy and an AI button. Ask, and a highlight scans the code while the AI thinks; then the explanation opens below and streams in word by word.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "code-window-2": {
    "slug": "code-window-2",
    "tab": "code",
    "title": "Code Window 2",
    "description": "Code Window 1 for several files: a tab per file, line numbers beside the code, Copy, and an AI button that explains the file you're looking at. Switching tabs eases the window to the new file's height.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "code-window-3": {
    "slug": "code-window-3",
    "tab": "code",
    "title": "Code Window 3",
    "description": "A small code editor window: open files as tabs, a + menu to open more, an ✕ on each tab to close it, line numbers, Copy, an AI button that explains the shown file, and a footer with Reload, Download and Share.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "code-window-4": {
    "slug": "code-window-4",
    "tab": "code",
    "title": "Code Window 4",
    "description": "A proposed change to a file, the way an AI agent hands it over: the path with +added −removed counts, each hunk with both sides' line numbers, red and green lines, and Reject / Accept at the bottom. Deciding folds away the lines that no longer apply.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Diff",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "code-window-5": {
    "slug": "code-window-5",
    "tab": "code",
    "title": "Code Window 5",
    "description": "One file, folded to its first lines: the path in a chip, AI, Copy and Close in the header, line numbers down the right, and Show all under a fade. The AI explains the code right below it.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Code",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "command-k-panel-1": {
    "slug": "command-k-panel-1",
    "tab": "navigation",
    "title": "Command K Panel 1",
    "description": "Search everything, or ask your agent. Filter chips narrow the results, the keyboard drives it all, and asking the agent shows its work: steps tick off under a glowing edge, then the answer streams in with its sources.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "command-k-panel-2": {
    "slug": "command-k-panel-2",
    "tab": "navigation",
    "title": "Command K Panel 2",
    "description": "A quiet ⌘K search: recent pages while the box is empty, results as you type, / to filter by category and Tab to step through them, ⌥1–9 to jump, and a footer of shortcuts. No AI, nothing in the way.",
    "category": "Search",
    "tags": [
      "Search",
      "Command palette",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "connect-integration": {
    "slug": "connect-integration",
    "tab": "integrations",
    "title": "Connect Integration",
    "description": "A dialog that walks someone through connecting an app as a trail of steps: sign in on the app's side, approve what agents can use, then check the connection. Each finished step gets a completed time.",
    "category": "Integrations",
    "tags": [
      "Integrations",
      "Modals",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "crm-customer-drawer": {
    "slug": "crm-customer-drawer",
    "tab": "cards",
    "title": "CRM Customer Drawer",
    "description": "A customer's profile for the side of a CRM: breadcrumb and actions, logo, name, website and team, quick actions, the account's details, and an AI button that explains the account, streamed in word by word.",
    "category": "CRM",
    "tags": [
      "CRM",
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "customer-ai-summary": {
    "slug": "customer-ai-summary",
    "tab": "ai",
    "title": "Customer AI Summary",
    "description": "A customer at a glance: logo, name, website and the account team, with quick actions (Message, Email, Add Note, Contract). The AI button opens a summary of the account under the card, streamed in word by word.",
    "category": "CRM",
    "tags": [
      "CRM",
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "dns-instruction": {
    "slug": "dns-instruction",
    "tab": "settings",
    "title": "DNS Instruction",
    "description": "The step where someone points their domain at you: the record to add with Copy on every value, a note on what's next, and Validate Domain, which turns the note green when the record is found.",
    "category": "Settings",
    "tags": [
      "Settings",
      "Onboarding",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "document-card-1": {
    "slug": "document-card-1",
    "tab": "cards",
    "title": "Document Card 1",
    "description": "A file as a card: a square cover beside its name, a line or two about it, and Share and Download. For reports your agents write, attachments and shared files.",
    "category": "Cards",
    "tags": [
      "Cards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "document-card-2": {
    "slug": "document-card-2",
    "tab": "cards",
    "title": "Document Card 2",
    "description": "A file as a wide card: a cover across the top, then its name, a line or two about it, and Share (copies the link) and Download, which shows progress and then says it's done.",
    "category": "Cards",
    "tags": [
      "Cards",
      "Files",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "email-card-1": {
    "slug": "email-card-1",
    "tab": "cards",
    "title": "Email Card 1",
    "description": "An inbox as cards: who sent it, its labels, two lines of the email, its status and the time. The card you point at lifts and shows quick actions: star, an AI summary streamed into the card, mark read or unread, and more (complete, archive).",
    "category": "Cards",
    "tags": [
      "Cards",
      "Inbox",
      "AI",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "empty-state-1": {
    "slug": "empty-state-1",
    "tab": "empty",
    "title": "Empty State 1",
    "description": "What a page shows before there's anything in it: what's missing, one line on what setting it up gives you and the button that does it, beside a faded preview of what will show up.",
    "category": "Empty states",
    "tags": [
      "Empty states",
      "Onboarding",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "empty-state-2": {
    "slug": "empty-state-2",
    "tab": "empty",
    "title": "Empty State 2",
    "description": "A compact empty state: what's missing, one line on what to do and the button that does it, beside a cover of soft mesh colours drifting under fine lines.",
    "category": "Empty states",
    "tags": [
      "Empty states",
      "Onboarding",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "empty-state-3": {
    "slug": "empty-state-3",
    "tab": "empty",
    "title": "Empty State 3",
    "description": "An empty data grid: what's missing and two buttons (add the first record, or try a demo), beside a faded sketch of the table it will become.",
    "category": "Empty states",
    "tags": [
      "Empty states",
      "Tables",
      "Onboarding",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "empty-state-4": {
    "slug": "empty-state-4",
    "tab": "empty",
    "title": "Empty State 4",
    "description": "A centred empty state for a list you can fill two ways: add the first record, or import a CSV from the picker or by dropping it on the card, with the file and its progress shown.",
    "category": "Empty states",
    "tags": [
      "Empty states",
      "Import",
      "Onboarding",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "event-selection-2": {
    "slug": "event-selection-2",
    "tab": "controls",
    "title": "Event Selection 2",
    "description": "Event Selection with a cover on each card: a soft image with an optional pill, a title and a line about the event. The chosen card lifts with a darker border. Arrow keys move the choice.",
    "category": "Forms",
    "tags": [
      "Forms",
      "Selection",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "event-selection": {
    "slug": "event-selection",
    "tab": "controls",
    "title": "Event Selection",
    "description": "Pick one event to track from a grid of cards. The chosen card lifts, takes a darker border and a dark steel icon tile. Arrow keys move the choice.",
    "category": "Forms",
    "tags": [
      "Forms",
      "Selection",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "faq-accordion-1": {
    "slug": "faq-accordion-1",
    "tab": "marketing",
    "title": "FAQ Accordion 1",
    "description": "Questions as separate cards: open one to read its answer, and the card turns grey and lifts. One open at a time, or several. For pricing pages, help centres and anywhere people have the same few questions.",
    "category": "Accordions",
    "tags": [
      "Accordions",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "faq-accordion-2": {
    "slug": "faq-accordion-2",
    "tab": "marketing",
    "title": "FAQ Accordion 2",
    "description": "FAQ Accordion 1 with tabs and an AI: questions sorted into topics, a link and a mail button, and an Ask AI button in each answer that opens an explanation inside the card.",
    "category": "Accordions",
    "tags": [
      "Accordions",
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "faq-accordion-3": {
    "slug": "faq-accordion-3",
    "tab": "marketing",
    "title": "FAQ Accordion 3",
    "description": "Questions as quiet rows, each with an icon. Open one and it becomes a raised card, with the answer lined up under the question. One open at a time, or several.",
    "category": "Accordions",
    "tags": [
      "Accordions",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "gallery-card-1": {
    "slug": "gallery-card-1",
    "tab": "cards",
    "title": "Gallery Card 1",
    "description": "A card that links somewhere: a cover image, a small label with an arrow, a title and a line or two about it. Lay several in a grid to show off items, templates or articles.",
    "category": "Cards",
    "tags": [
      "Cards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "gallery-card-2": {
    "slug": "gallery-card-2",
    "tab": "cards",
    "title": "Gallery Card 2",
    "description": "The wide card: an image on the left, then a small label with an arrow, a title and a line or two about it. In narrow spaces the image moves on top. Stack several to list items, templates or articles.",
    "category": "Cards",
    "tags": [
      "Cards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "gallery-card-3": {
    "slug": "gallery-card-3",
    "tab": "cards",
    "title": "Gallery Card 3",
    "description": "Gallery Card 1 the other way up: a title with an arrow and a line or two about it first, then a wide image. For blog posts, case studies and anything where the words lead.",
    "category": "Cards",
    "tags": [
      "Cards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "gallery-card-4": {
    "slug": "gallery-card-4",
    "tab": "cards",
    "title": "Gallery Card 4",
    "description": "An asset card: a wide cover, a category with a star to save it, the title and a line or two about it, then Copy code and Download side by side. For gradient, icon and template galleries.",
    "category": "Cards",
    "tags": [
      "Cards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "integration-cards-1": {
    "slug": "integration-cards-1",
    "tab": "integrations",
    "title": "Integration Cards 1",
    "description": "Apps people can connect, one card each: logo, name, a line about it and its tags, then Connected or Connect and a ⋯ menu. Connect shows progress; the menu checks, pauses or deletes.",
    "category": "Integrations",
    "tags": [
      "Integrations",
      "Settings",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "integration-cards-2": {
    "slug": "integration-cards-2",
    "tab": "integrations",
    "title": "Integration Cards 2",
    "description": "Integration Cards 1, compact: the logo on the left and Connected or Connect with a ⋯ menu on the right, then the name and a line about the app. Connect shows progress; the menu checks, pauses or deletes.",
    "category": "Integrations",
    "tags": [
      "Integrations",
      "Settings",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "integration-dropdown": {
    "slug": "integration-dropdown",
    "tab": "integrations",
    "title": "Integration Dropdown",
    "description": "The ⋯ menu for a connected app: Check Status and Reconnect without closing, the instructions and the app's site, then View Status Report, Pause and Delete with a second press to confirm.",
    "category": "Integrations",
    "tags": [
      "Integrations",
      "Menus",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "list-item-card-1": {
    "slug": "list-item-card-1",
    "tab": "cards",
    "title": "List Item Card 1",
    "description": "A text-only card that links somewhere: a small label with an arrow, a title and a line or two about it. Stack several for a list of docs, items or articles, or lay them in a grid.",
    "category": "Cards",
    "tags": [
      "Cards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "login-modal-1": {
    "slug": "login-modal-1",
    "tab": "modals",
    "title": "Login Modal 1",
    "description": "Sign in without leaving the page: email and password with show/hide, Continue, reset and register links, and the terms. It checks the fields first, shows progress while it signs in, and keeps focus inside until it closes.",
    "category": "Modals",
    "tags": [
      "Auth",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "marquee-app-dock": {
    "slug": "marquee-app-dock",
    "tab": "navigation",
    "title": "Marquee App Dock",
    "description": "A bar of app icons that glides sideways in an endless loop. Point at an app or Tab to it and the loop eases to a stop, the app grows like a dock icon and a tooltip names it.",
    "category": "Navigation",
    "tags": [
      "Navigation",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "mention-menu-1": {
    "slug": "mention-menu-1",
    "tab": "composers",
    "title": "Mention Menu 1",
    "description": "Search agents and people to @mention, grouped, with roles on the right. The AI Prompt Composer's @ menu, on its own.",
    "category": "Composer menus",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "model-fusion-menu-1": {
    "slug": "model-fusion-menu-1",
    "tab": "composers",
    "title": "Model Fusion Menu 1",
    "description": "Pick one or more models whose answers are fused into one reply: avatars, short descriptions, checkboxes, a count and Reset. The AI Prompt Composer's Model Fusion menu, on its own.",
    "category": "Composer menus",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "note-action-dropdown": {
    "slug": "note-action-dropdown",
    "tab": "productivity",
    "title": "Note Action Dropdown",
    "description": "A note's ⋯ menu: Open, Edit, Pin, Duplicate and Share, then Add To Folder (with the folders beside it), Archive and Delete, which asks for a second press.",
    "category": "Notes",
    "tags": [
      "Notes",
      "Menus",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "note-editor-dropdown": {
    "slug": "note-editor-dropdown",
    "tab": "productivity",
    "title": "Note Editor Dropdown",
    "description": "The insert-a-block menu of a note editor: headings and paragraph, three kinds of list, image and video, table, code and quote. Rows stay muted until pointed at; type a letter to jump.",
    "category": "Notes",
    "tags": [
      "Notes",
      "Menus",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "overview-card-1": {
    "slug": "overview-card-1",
    "tab": "dashboards",
    "title": "Overview Card 1",
    "description": "A deck of metric cards: flip through them with the arrows, pick the period, refresh, and ask the AI what the number on top means. The answer streams in below.",
    "category": "Dashboards",
    "tags": [
      "Dashboards",
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "overview-card-2": {
    "slug": "overview-card-2",
    "tab": "dashboards",
    "title": "Overview Card 2",
    "description": "Four metrics in a grid, each with a colour key, its number and a change pill. Pick a period and every number updates; press a card and the AI explains it, streamed in under the grid.",
    "category": "Dashboards",
    "tags": [
      "Dashboards",
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "overview-card-3": {
    "slug": "overview-card-3",
    "tab": "dashboards",
    "title": "Overview Card 3",
    "description": "Four metrics in a grid, each with a colour dot, a large number, a change pill and a short note on what moved it. Pick a period and every number and note updates; press a card to read the whole note.",
    "category": "Dashboards",
    "tags": [
      "Dashboards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "overview-card-4": {
    "slug": "overview-card-4",
    "tab": "dashboards",
    "title": "Overview Card 4",
    "description": "Metric cards with a trend: a colour dot, a large number with its change pill, and a step line of how it got there. Pick a period and every number and line updates, the lines drawing in again.",
    "category": "Dashboards",
    "tags": [
      "Dashboards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "overview-card-5": {
    "slug": "overview-card-5",
    "tab": "dashboards",
    "title": "Overview Card 5",
    "description": "Period tabs and Refresh over metric cards: a colour square, the number with a muted word, the change in a pill, and a soft area chart along the bottom. Point along a chart and the number shows each step.",
    "category": "Dashboards",
    "tags": [
      "Dashboards",
      "Charts",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "overview-item-1": {
    "slug": "overview-item-1",
    "tab": "dashboards",
    "title": "Overview Item 1",
    "description": "One metric up close: period tabs and Refresh over the number, a ⋯ menu and a note on what moved it, then the trend as a soft area chart with the change. Switching period counts the number and reshapes the chart.",
    "category": "Dashboards",
    "tags": [
      "Dashboards",
      "Charts",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "payment-cards": {
    "slug": "payment-cards",
    "tab": "pricing",
    "title": "Payment Cards",
    "description": "The cards on file, each with its network's mark, last four digits and expiry. Make Primary moves a card to the top, Remove leaves an Undo for a few seconds, and Add Card adds one.",
    "category": "Billing",
    "tags": [
      "Billing",
      "Settings",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "payment-stack-small": {
    "slug": "payment-stack-small",
    "tab": "pricing",
    "title": "Payment Stack Small",
    "description": "The cards on file as small overlapping network tiles. Point at one and it grows and steps out, with the card's name and expiry above it.",
    "category": "Billing",
    "tags": [
      "Billing",
      "Payments",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "paywall-1": {
    "slug": "paywall-1",
    "tab": "pricing",
    "title": "Paywall 1",
    "description": "The card you show in place of a feature that needs a higher plan: what upgrading unlocks, the plan's name linking to your pricing page, and an Upgrade button that spins while your checkout gets going.",
    "category": "Pricing",
    "tags": [
      "Pricing",
      "Upsell",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "paywall-2": {
    "slug": "paywall-2",
    "tab": "pricing",
    "title": "Paywall 2",
    "description": "A wide paywall: what upgrading unlocks, the plan's name linking to your pricing page, and an Upgrade button that spins while your checkout gets going, beside a faded preview of the locked feature.",
    "category": "Pricing",
    "tags": [
      "Pricing",
      "Upsell",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "paywall-3": {
    "slug": "paywall-3",
    "tab": "pricing",
    "title": "Paywall 3",
    "description": "A paywall card with a choice: Upgrade, which spins while your checkout gets going, or Compare plans, which takes people to your plans. The plan's name links to your pricing page.",
    "category": "Pricing",
    "tags": [
      "Pricing",
      "Upsell",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "paywall-4": {
    "slug": "paywall-4",
    "tab": "pricing",
    "title": "Paywall 4",
    "description": "A paywall led by a preview of what upgrading unlocks: a small stack of emails, then the title, the plan's name linking to your pricing page, and Upgrade beside Play Demo Video.",
    "category": "Pricing",
    "tags": [
      "Pricing",
      "Paywall",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "testimonial-card-1": {
    "slug": "testimonial-card-1",
    "tab": "marketing",
    "title": "Testimonial Card 1",
    "description": "A customer's words, plainly: a small avatar, the quote, then who said it and where they work. Give it several and small arrows page through them.",
    "category": "Testimonials",
    "tags": [
      "Testimonials",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "navigation-bar-1": {
    "slug": "navigation-bar-1",
    "tab": "navigation",
    "title": "Navigation Bar 1",
    "description": "A floating pill that rests folded into one round picture. Point at it and it opens sideways to show the links and a sun or moon button for light and dark.",
    "category": "Navigation",
    "tags": [
      "Navigation",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "gradient-button-1": {
    "slug": "gradient-button-1",
    "tab": "controls",
    "title": "Gradient Button 1",
    "description": "A call to action on a moving mesh gradient drawn in code, with a white hairline edge and a pink glow underneath. Pointing at it swells the mesh and lifts the glow.",
    "category": "Buttons",
    "tags": [
      "Buttons",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "appearance-switch-2": {
    "slug": "appearance-switch-2",
    "tab": "settings",
    "title": "Appearance Switch 2",
    "description": "A small switch with a line of text beside it saying what it will do: Switch to dark mode, then Switch to light mode. The thumb slides and the track fills when dark is on.",
    "category": "Settings",
    "tags": [
      "Settings",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "pricing-card-3": {
    "slug": "pricing-card-3",
    "tab": "pricing",
    "title": "Pricing Card 3",
    "description": "A service plan, quietly: its name in small mono, a large price, a line about who it's for and a button with an arrow, then what's included as plain lines. Made for studios, agencies and consultants.",
    "category": "Pricing",
    "tags": [
      "Pricing",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "step-card-1": {
    "slug": "step-card-1",
    "tab": "marketing",
    "title": "Step Card 1",
    "description": "One step of how you work: a picture on top, then the step number in mono, a title and a line about it, inside a white card.",
    "category": "Steps",
    "tags": [
      "Steps",
      "Classic · Modern",
      "Light · Dark"
    ]
  },
  "step-card-2": {
    "slug": "step-card-2",
    "tab": "marketing",
    "title": "Step Card 2",
    "description": "One step of how you work, without a card: a picture on top, then the step number in mono, a title and a line about it, straight on your page.",
    "category": "Steps",
    "tags": [
      "Steps",
      "Classic · Modern",
      "Light · Dark"
    ]
  },
  "agent-chat-menu": {
    "slug": "agent-chat-menu",
    "tab": "agents",
    "title": "Agent Chat Menu",
    "description": "A dropdown of your agents, each with its flower, its name and what it's for, then Manage agents below a full-width divider. Open it from your own button, or from the Quick Chat split button it brings along.",
    "category": "Agents",
    "tags": [
      "Agents",
      "Menus",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "chat-layout-menu": {
    "slug": "chat-layout-menu",
    "tab": "agents",
    "title": "Chat Layout Menu",
    "description": "A dropdown of where a chat sits: Side Drawer, Full Page, Pop Up and Minimize, each with its own little picture and a green check on the current one. Open it from your own button, or from the small layout button it brings along.",
    "category": "Agents",
    "tags": [
      "Agents",
      "Menus",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "video-card-1": {
    "slug": "video-card-1",
    "tab": "cards",
    "title": "Video Card 1",
    "description": "A short clip of your product with a title, a line about it and a Check it out link. It plays muted and loops only while on screen, at the video's own shape; press it to watch it large.",
    "category": "Cards",
    "tags": [
      "Cards",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "profile-card-1": {
    "slug": "profile-card-1",
    "tab": "marketing",
    "title": "Profile Card 1",
    "description": "A person at a glance: a small photo, their name and title, icon links and View Portfolio, then their recent projects as quiet rows of when, where and what they did.",
    "category": "Profiles",
    "tags": [
      "Profiles",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "testimonial-card-2": {
    "slug": "testimonial-card-2",
    "tab": "marketing",
    "title": "Testimonial Card 2",
    "description": "A customer's words with their company: the avatar and the company's wordmark on top, then who said it, then the quote. Give it several and small arrows page through them.",
    "category": "Testimonials",
    "tags": [
      "Testimonials",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "ask-ai-button-row": {
    "slug": "ask-ai-button-row",
    "tab": "ai",
    "title": "Ask AI Button Row",
    "description": "A row of AI assistants (ChatGPT, Grok, Gemini, Perplexity, Copilot and Claude), each opening with your question already typed, so people can ask their own AI about your product.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "pricing-card-2": {
    "slug": "pricing-card-2",
    "tab": "pricing",
    "title": "Pricing Card 2",
    "description": "One plan, plainly: seat pills, the name and who it's for, a one-time price, a checklist and the button. The recommended plan gets a darker outline and the dark button.",
    "category": "Pricing",
    "tags": [
      "Pricing",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "pricing-card-1": {
    "slug": "pricing-card-1",
    "tab": "pricing",
    "title": "Pricing Card 1",
    "description": "A plan's card with tabs to flip between plans: icon, name, price, what's included and a button. The featured plan wears a mesh-gradient border and button.",
    "category": "Pricing",
    "tags": [
      "Pricing",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "progress-trail-1": {
    "slug": "progress-trail-1",
    "tab": "workflows",
    "title": "Progress Trail 1",
    "description": "An agent's run as a trail of steps joined by arrows: done steps checked, the running step spinning in a dashed outline, the rest waiting, and the last step green when the run ends. A failed step turns red and can offer Retry.",
    "category": "Progress",
    "tags": [
      "Progress",
      "AI patterns",
      "Agents",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "promotional-modal-1": {
    "slug": "promotional-modal-1",
    "tab": "modals",
    "title": "Promotional Modal 1",
    "description": "A friendly offer that pops into the bottom-right corner for people on your demo or free plan: your logo, a headline, a discount code to copy, and a way to pricing. It doesn't take focus or block the page.",
    "category": "Modals",
    "tags": [
      "Upsell",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "promotional-modal-2": {
    "slug": "promotional-modal-2",
    "tab": "modals",
    "title": "Promotional Modal 2",
    "description": "A friendly offer that pops into the bottom-right corner, led by a cover: a mesh gradient that drifts slowly, or your own image. A headline, a line or two, and a way to pricing. It doesn't take focus or block the page.",
    "category": "Modals",
    "tags": [
      "Upsell",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "selective-table-1": {
    "slug": "selective-table-1",
    "tab": "tables",
    "title": "Selective Table 1",
    "description": "A data table with a checkbox on every row. Pick rows, a range with Shift, or all of them; selected rows turn grey and a floating bar shows how many are picked and your actions, such as export and delete.",
    "category": "Tables",
    "tags": [
      "Tables",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "setup-progress-trail": {
    "slug": "setup-progress-trail",
    "tab": "workflows",
    "title": "Setup Progress Trail",
    "description": "A setup checklist as a trail of steps on a thin line: done steps rest at half strength behind a dark check, the one in progress spins, and the rest wait. Each step can open its part of the setup.",
    "category": "Progress",
    "tags": [
      "Progress",
      "Onboarding",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "sidebar-1": {
    "slug": "sidebar-1",
    "tab": "navigation",
    "title": "Sidebar 1",
    "description": "A two-tier sidebar for finance, investment and portfolio-management apps: a rail of product areas, and next to it the chosen area's menu with grouped links, a workspace switcher, an AI suggestion card and the signed-in user. The menu collapses to icons.",
    "category": "Two-tier sidebars",
    "tags": [
      "Two-tier sidebar",
      "Finance",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "sidebar-2": {
    "slug": "sidebar-2",
    "tab": "navigation",
    "title": "Sidebar 2",
    "description": "A single sidebar for AI-native CRM apps: a workspace switcher, search, your AI agents, grouped links with Soon items, a workspace group at the bottom and the signed-in user. It collapses to icons with tooltips.",
    "category": "Sidebars",
    "tags": [
      "Sidebar",
      "CRM",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "sidebar-3": {
    "slug": "sidebar-3",
    "tab": "navigation",
    "title": "Sidebar 3",
    "description": "Sidebar 1's icon rail on its own: the logo, Search, the AI assistant, your areas as icons, tools at the bottom and the signed-in user. Every icon names itself in a tooltip, with its shortcut.",
    "category": "Sidebars",
    "tags": [
      "Sidebar",
      "Finance",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "sidebar-4": {
    "slug": "sidebar-4",
    "tab": "navigation",
    "title": "Sidebar 4",
    "description": "A calm single sidebar for agency and project apps: Search or ask, small-titled groups with counts, Appearance with Light, Dark and System, a Getting Started checklist, and the workspace and user at the foot. It collapses to icons and resizes from its edge.",
    "category": "Sidebars",
    "tags": [
      "Sidebar",
      "Agency",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "simple-composer-1": {
    "slug": "simple-composer-1",
    "tab": "composers",
    "title": "Simple Composer 1",
    "description": "A one-line AI prompt box: attach files, type (it grows as you go), dictate, jump into voice mode, and send with a button in the AI gradient.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "simple-composer-2": {
    "slug": "simple-composer-2",
    "tab": "composers",
    "title": "Simple Composer 2",
    "description": "A one-line AI prompt box with an effort picker (Auto, Low, Medium, High). Its main button starts voice mode while the box is empty and turns into Send once you type.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "simple-composer-3": {
    "slug": "simple-composer-3",
    "tab": "composers",
    "title": "Simple Composer 3",
    "description": "A one-line AI prompt box with the main button beside it: attach files, the agent's orb, an effort picker, dictation and a photo or screenshot button. The square beside it is Voice mode until you type, then Send.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "simple-table-1": {
    "slug": "simple-table-1",
    "tab": "tables",
    "title": "Simple Table 1",
    "description": "",
    "category": "Tables",
    "tags": [
      "Tables",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "simple-table-2": {
    "slug": "simple-table-2",
    "tab": "tables",
    "title": "Simple Table 2",
    "description": "A paged data table: sortable columns, status pills, a copy button on the cells you choose, and a footer with the total and page buttons. Rows glide when you sort and fade in when you change page.",
    "category": "Tables",
    "tags": [
      "Tables",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "simple-workflow-card": {
    "slug": "simple-workflow-card",
    "tab": "workflows",
    "title": "Simple Workflow Card",
    "description": "One step of an automation: its kind (TRIGGER, WORKFLOW or ACTION), its status and a ⋯ menu to pause, resume or edit, then its title and what it does. The card Workflow Connection 2 is made of.",
    "category": "Workflows",
    "tags": [
      "Workflows",
      "Automation",
      "Classic · Modern",
      "Keyboard ready",
      "Light · Dark"
    ]
  },
  "skills-menu-1": {
    "slug": "skills-menu-1",
    "tab": "composers",
    "title": "Skills Menu 1",
    "description": "Search the skills an agent can use, each with a coloured icon tile and a one-line description. The AI Prompt Composer's Skills menu, on its own.",
    "category": "Composer menus",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "sorting-dropdown": {
    "slug": "sorting-dropdown",
    "tab": "tables",
    "title": "Sorting Dropdown",
    "description": "A sort menu for a table: pick a column, then Ascending, Descending or No Sort in the small menu beside it. The sorted column shows its direction; Clear All removes the sort.",
    "category": "Tables",
    "tags": [
      "Tables",
      "Menus",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "steel-button": {
    "slug": "steel-button",
    "tab": "controls",
    "title": "Steel Button",
    "description": "A dark, brushed-steel button with a light-catching edge and an optional keycap. Its shortcut presses it from anywhere on the page. It brightens on hover and sinks when pressed.",
    "category": "Buttons",
    "tags": [
      "Buttons",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "sticky-note-1": {
    "slug": "sticky-note-1",
    "tab": "productivity",
    "title": "Sticky Note 1",
    "description": "A sticky note you can write on and move: a title and a note typed straight onto it, who's edited it, and ⋯ for its colour, copying and deleting. Drag it anywhere inside its parent.",
    "category": "Notes",
    "tags": [
      "Notes",
      "Collaboration",
      "Draggable",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "suggestion-card-1": {
    "slug": "suggestion-card-1",
    "tab": "ai",
    "title": "Suggestion Card 1",
    "description": "Your AI's suggestions, one at a time: a cover in each suggestion's colours, a title and a line or two, ‹ 1/5 › to page, ✕ to dismiss and → to act. Dismiss them all and it says you're caught up.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "suggestion-gallery": {
    "slug": "suggestion-gallery",
    "tab": "ai",
    "title": "Suggestion Gallery",
    "description": "AI Suggestion Cards with a cover: a stack of AI-drafted suggestions, each with an image on top, that people can accept, dismiss, copy, regenerate and browse. The cards behind peek out on both sides, text streams in as the model writes it, and every action has a shortcut.",
    "category": "AI patterns",
    "tags": [
      "AI patterns",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "workflow-connection-2": {
    "slug": "workflow-connection-2",
    "tab": "workflows",
    "title": "Workflow Connection 2",
    "description": "The simpler Workflow Connection: a trigger and the workflow it starts, as two Simple Workflow Cards on a small canvas. Drag the workflow card anywhere and the line re-attaches to the sides that face each other; it flows while both are active.",
    "category": "Workflows",
    "tags": [
      "Workflows",
      "Automation",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "workflow-connection": {
    "slug": "workflow-connection",
    "tab": "workflows",
    "title": "Workflow Connection",
    "description": "A trigger and the workflow it starts, on a small canvas: drag the workflow card anywhere and the line re-attaches to the sides that face each other. Pick the trigger's window (30 · 60 · 90 days), and pause, resume or edit either side from its ⋯ menu.",
    "category": "Workflows",
    "tags": [
      "Workflows",
      "Automation",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  },
  "workflow-trigger": {
    "slug": "workflow-trigger",
    "tab": "workflows",
    "title": "Workflow Trigger",
    "description": "The trigger card from Workflow Connection, on its own: what starts an automation, its window (Within 30 · 60 · 90 days), its status, and a ⋯ menu to pause, resume or edit it.",
    "category": "Workflows",
    "tags": [
      "Workflows",
      "Automation",
      "Classic · Modern",
      "Keyboard ready",
      "Light · Dark"
    ]
  },
  "workspace-switcher-1": {
    "slug": "workspace-switcher-1",
    "tab": "navigation",
    "title": "Workspace Switcher 1",
    "description": "The workspace switcher at the top of a sidebar: the current workspace, and a menu to switch to another one, with actions underneath (new workspace, settings, sign out). Sidebar 2 uses it.",
    "category": "Sidebars",
    "tags": [
      "Sidebar",
      "Menu",
      "Classic · Modern",
      "Keyboard ready",
      "Reduced motion",
      "Light · Dark"
    ]
  }
};
