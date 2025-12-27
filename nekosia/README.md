# 🌸 Cute Anime Images - Nekosia Explorer

A vibrant, responsive web application that allows users to explore, search, and save high-quality anime images using the **Nekosia API**. Featuring a pastel anime-inspired aesthetic, dark mode support, and detailed image metadata.

## ✨ Features

* **Random Image Discovery:** Quickly fetch a random high-quality anime illustration.
* **Search by Category:** Filter images by specific tags (e.g., "cute", "maid", "waifu").
* **Browse Categories:** Dynamically load and display available tags from the API.
* **Favorites System:** Save your favorite images locally (using `localStorage`) so they persist even after refreshing the page.
* **Detailed Modals:** Click any image to see a "Booru-style" detail view including:
    * Artist attribution and profile links.
    * Dominant color palettes.
    * Image tags and source links.
* **Dark Mode:** A built-in toggle for comfortable night-time viewing.
* **Fully Responsive:** Optimized for both desktop and mobile devices.

## 🛠️ Built With

* **HTML5 & CSS3:** Semantic structure and custom CSS variables for easy theme switching.
* **Vanilla JavaScript (ES6+):** Asynchronous API handling using `fetch` and `async/await`.
* **Nekosia API:** The engine powering the image data.
* **Font Awesome:** For crisp, scalable iconography.

## 🚀 How to Run the Project

Because this project uses JavaScript `fetch` calls to an external API, it is best viewed through a local server environment to prevent potential browser security (CORS) issues.

### Method 1: VS Code Live Server (Recommended)
1.  Install the **Live Server** extension by Ritwick Dey from the VS Code Marketplace.
2.  Right-click on `index.html` in your file explorer.
3.  Select **"Open with Live Server"**.
4.  The project will automatically open in your browser at `http://127.0.0.1:5501`.

### Method 2: Manual Opening
1.  Simply double-click the `index.html` file in your folder.
2.  *Note: Some browser security settings may block API requests when running via the `file://` protocol.*

## 📂 File Structure

* `index.html` - The main structure and UI components.
* `style.css` - Custom styling, animations, and Dark Mode variables.
* `script.js` - Logic for API calls, favorites management, and modal interactions.
* `settings.json` - VS Code specific configuration for the Live Server port.

## 📝 License

Powered by [Nekosia API](https://nekosia.cat/). Images are subject to the copyright of their respective artists as attributed in the image details modal.