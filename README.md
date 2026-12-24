# Ankipan AI — Doraemon Memory Bread Flashcards

An AI-powered flashcard web app inspired by Doraemon's **Memory Bread (Ankipan)** gadget. Paste your study notes or enter a topic, press them onto slices of Memory Bread, flip to study, and "eat" each slice once you've memorized it.

---

## 1. Product Brief

- **Who it's for:** Students, self-learners, and anyone cramming for a quiz who wants studying to feel playful instead of boring.
- **What it does:** Turns any pasted study notes or topic into interactive "Memory Bread" flashcards. Users can generate cards using an optional Gemini API key or the built-in smart note parser, flip cards to test recall, and "eat" mastered slices to track progress.
- **What's on the screen:**
  - **Header:** Ankipan logo with Doraemon's bell & blue theme, current deck selector, and a "Slices Eaten" progress bar.
  - **Left / Top Panel (Toaster / Imprinter):** A text box to enter a topic or paste study notes, a card-count selector (4, 6, or 8 slices), an optional Gemini API key input, and a **"Press onto Bread"** button.
  - **Main Stage (Memory Bread Card):** A large, toast-shaped flashcard that flips in 3D when clicked, showing the Question on the front and Answer on the back, plus **"Keep Studying"** and **"Eat Slice (Got It!)"** buttons.
  - **Deck Tray:** A visual row of mini bread slices showing which cards are pending vs. eaten (with a bite mark), plus a **"Re-toast Deck"** reset button.

---

## 2. Prompt Used to Build This App

> Build a clean, single-page web app called **Ankipan AI** inspired by Doraemon's Memory Bread.
> - **Layout:** Warm toasted-bread cream background with Doraemon blue (`#0096E6`), red collar (`#E63946`), and golden crust (`#D99B52`) accents. Top bar with app title, deck switcher, and progress meter. Left panel has a topic/notes input, card count selector, optional Gemini API key field, and a "Press onto Bread" button. Main area shows a 3D-flippable bread-slice flashcard with "Keep Studying" and "Eat Slice" buttons below it, plus a mini slice tray at the bottom.
> - **Features & Interactions:**
>   1. Tapping **"Press onto Bread"** generates flashcards from the user's topic or pasted notes (calling Gemini API if a key is provided, or using a smart built-in parser/generator otherwise) and loads the new deck.
>   2. Tapping the **Memory Bread card** flips it smoothly in 3D between Question and Answer.
>   3. Tapping **"Eat Slice (Got It!)"** marks the card as memorized, adds a bite-mark indicator, increments the progress bar, and advances to the next un-eaten slice.
>   4. Tapping **"Keep Studying"** moves the card to the end of the queue so the user sees it again.
>   5. All decks and progress persist in `localStorage`, and users can switch between starter decks or reset a deck with **"Re-toast Deck"**.

---

## 3. Running Locally

You can open `index.html` directly in your browser, or serve it locally with Python:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

---

## 4. Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Ankipan AI Memory Bread flashcard app"
git branch -M main
git remote add origin https://github.com/<your-username>/ankipan-flashcards.git
git push -u origin main
```
