# Ghost Typer 👻

**The ultimate VS Code extension for coding content creators.**

Ghost Typer automatically writes your code for you, simulating realistic human typing behavior in your active editor. It is designed specifically for recording tutorials, demos, and coding videos without the stress of typing live or making mistakes on camera.

## 🚀 Why use Ghost Typer?

* **Perfect Recordings:** Pre-write your code and let the ghost type it out error-free (or with planned errors!).
* **Focus on Commentary:** Explain the concepts while the code appears on screen automatically.
* **Cinematic B-Roll:** Create smooth, consistent coding shots for intros and promo videos.
* **Clean Interface:** Automatically hides the sidebar so your viewers only see the code.

## ✨ Features

* **🤖 Human Mode:** Simulates realistic character-by-character typing. It includes variable speed "jitter" and natural pauses when hitting new lines.
* **⚡ Turbo Mode:** Rapidly types code in chunks. Perfect for skipping through boilerplate or long imports quickly.
* **❌ Human Typos:** Optionally enables realistic mistakes. The ghost will occasionally hit a wrong key, pause (realizing the mistake), backspace, and correct it.
* **⏱️ Start Delay:** Set a countdown (e.g., 5 seconds) before typing begins. This gives you time to hide your mouse cursor or clear notifications before the "action" starts.
* **🙈 Auto-Close Sidebar:** Automatically closes the extension sidebar when you click Start, leaving your full screen focused on the code editor.
* **⏯️ Full Control:** Pause, Resume, or Stop the typing at any time if you need to break your flow or explain a specific line.

## 📦 Installation

Since this is a custom extension, install it using the `.vsix` file:

1.  Download the `ghost-typer.vsix` file.
2.  Open VS Code.
3.  Go to the **Extensions** view (`Ctrl+Shift+X`).
4.  Click the **...** (More Actions) menu at the top-right of the sidebar.
5.  Select **Install from VSIX...** and choose the file.

## 🎮 How to Use

1.  Open the file where you want the code to appear.
2.  Click the **Ghost Typer 👻** icon in the sidebar.
3.  **Paste** your finished code into the text area.
4.  **Configure** your settings:
    * **Mode:** Choose **Human** (realistic) or **Turbo** (fast).
    * **Speed:** Adjust the base typing delay (lower is faster).
    * **Start Delay:** Set how many seconds to wait before typing starts (default is 5s).
    * **Auto-Close Sidebar:** Check this to hide the menu automatically when typing starts.
    * **Human Typos:** Check this if you want simulated mistakes.
5.  Click **Start**.
6.  *The sidebar will close, the countdown will run, and then the Ghost will begin typing!*

## ⚙️ Controls

| Control | Description |
| :--- | :--- |
| **Start** | Begins the countdown and typing process. |
| **Pause** | Temporarily halts typing. (Useful if you need to stop and talk). |
| **Resume** | Continues typing from where it left off. |
| **Stop** | Completely stops the typing and resets the engine. |

## 🤝 Contributing

Feel free to fork this repository and submit Pull Requests if you want to add features like sound effects or syntax highlighting support!

## 📄 License

This project is licensed under the MIT License.

---
*Built with ❤️ by [Marjuk06](https://github.com/Marjuk06)*