/*
    script.js
    Global JavaScript for Portfolio Website
    Author: Annabelle Webb
    Decription: This file contains shared Javascript functions used across all pages.
*/

/*
    Live Neon Clock Function
    Retrieves the current system time, formats it as HH:MM:SS, and returns it as a string for display in the footer clock element.
*/
function getCurrentTime() {
    const now = new Date();

    // Covert to 12-hour format and ensure leading zero
    let hours = now.getHours() % 12 || 12;
    hours = String(hours).padStart(2, "0");

    //Extract minutes and seconds with leading zeros
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    //Determine AM or PM
    const period = now.getHours() >= 12 ? "PM" : "AM";

    //Return formatted time string
    return `${hours}:${minutes}:${seconds} ${period}`;
}

/*
    Clock Update Loop
    Locates the footer clock element and updates its displayed time once per second using the getCurrentTime() function.
*/
function startClock() {
    const clockElement = document.getElementById("neon-clock");

    //Update the clock immediately on page load
    clockElement.textContent = getCurrentTime();

    //Update the clock every second
    setInterval(() => {
        clockElement.textContent = getCurrentTime();
    }, 1000);
}

/*
    Random Programming Quote Fetcher
    Fetches a random programming quote from a public API and displays inside the quote-box element on the Interactive Features page.
*/
function setupQuoteFetcher() {
    const quoteText = document.getElementById("quote-text");
    const quoteBtn = document.getElementById("quote-btn");

    //If the elements dont exist on this page stop the function
    if (!quoteText || !quoteBtn) return;

    //When the button is clicked, fetch new quote
    quoteBtn.addEventListener("click", () => {
        quoteText.textContent = "Loading...";

        fetch("http://api.quotable.io/random?tags=technology,famous-quotes")
            .then(response => response.json())
            .then(data => {
                // Display the quote and author
                quoteText.textContent = `"${data.content}" - ${data.author}`;
            })
            .catch(() => {
                quoteText.textContent = "Error: Could not load quote.";
            });
    });
}

/*
    Interactive Terminal Window
    Allows the user to type commands and recieve responses.
*/
function setupTerminal() {
    const output = document.getElementById("terminal-output");
    const input = document.getElementById("terminal-input");

    if (!output || !input) return;

    //Focus input automatically
    input.focus();

    // Startup banner
    output.innerHTML += `
    Neon Terminal v1.0
    Type 'help' to begin.

    `;

    input.addEventListener("keydown", function (event) {
        // Navigate commad history with ArrowUp
        if (event.key === "ArrowUp") {
            if (historyIndex > 0) {
                historyIndex--;
                input.value = history[historyIndex];
            }
            return;
        }

        //Navigate command history with ArrowDown
        if (event.key === "ArrowDown") {
            if (historyIndex < history.length - 1) {
                historyIndex++;
                input.value = history[historyIndex];
            } else {
                input.value = "";
            }
            return;
        }

        //Auto-complete with tab
        if (event.key === "Tab") {
            event.preventDefault(); //stop browser from switching focus

            const commands = [
                "help", "about", "projects", "contact", "clear", "time", "date", "joke", "quote", "skills", "socials", "ascii", "echo", "ls", "cd", "cat", "commands"
            ];

            const match = commands.find(c => c.startsWith(input.value.toLowerCase()));
            if (match) input.value = match;

            return;
        }

        //Enter Key to run the command
        if (event.key === "Enter") {
            const command = input.value.trim();

            //Save command to history
            history.push(command);
            historyIndex = history.length;

            input.value = "";
            handleCommand(command, output);
        }
    })
}

//Terminal command history
let history = [];
let historyIndex = -1;

// Fake file system structure
const fileSystem = {
    "/": ["about.txt", "skills.txt", "projects.txt"],
    "/docs": ["readme.txt"]
};

//Current directory
let currentDir = "/";

/*
    Command Handler
    Process user commands and prints responses.
*/
function handleCommand(cmd, output) {
    const lower = cmd.toLowerCase();

    //Print the command
    output.innerHTML += `> ${cmd}\n`;

    //Handle "cd <directory>"
    if (lower.startsWith("cd")) {
        const dir = cmd.substring(3).trim();

        if (fileSystem[dir]) {
            currentDir = dir;
            output.innerHTML += `Moved to ${dir}\n\n`;
        } else {
            output.innerHTML += `Directory not found: ${dir}\n\n`;
        }

        return;
    }

    //Handle "cat <file>"
    if (lower.startsWith("cat")) {
        const file = cmd.substring(4).trim();

            //Check current directory for the file
            if (fileSystem[currentDir].includes(file)) {

                //File contents
                if (file === "about.txt") {
                    output.innerHTML += "Annabelle Webb - Programmer, Linux User, Web Developer.\n\n";
                }
                else if (file === "skills.txt") {
                    output.innerHTML += "HTML, CSS, JavaScript, Python, Linux, Web Development\n\n";
                }
                else if (file === "project.txt") {
                    output.innerHTML += "See the projects page for full project descriptions.\n\n";
                }
                else if (file === "readme.txt") {
                    output.innerHTML += "Welcome to the docs directory.\n\n";
                }
                else {
                    output.innerHTML += `File is empty: ${file}\n\n`;
                }
            } else {
                output.innerHTML += `File not found: ${file}\n\n`;
            }

            return;
    }

    switch (lower) {
        case "help":
            output.innerHTML += "Available commands:\nhelp\nabout\nprojects\ncontact\nclear\n\n";
            break;

        case "about":
            output.innerHTML += "Annabelle Webb - Programmer, Linux enthusiast, and web developer.\n\n";
            break;

        case "projects":
            output.innerHTML += "View my full project list on the Projects page.\n\n";
            break;

        case "contact":
            output.innerHTML += "You can reach me through the Contact page.\n\n";
            break;

        case "clear":
            output.innerHTML = "";
            break;

        case "ls":
            output.innerHTML += fileSystem[currentDir].join("\n") + "\n\n";
            break;

        case "cd":
            output.innerHTML += "Usage: cd <directory>\n\n";
            break;

        default:
            output.innerHTML += "Unknown command. Type 'help' for a list of commands.\n\n";
    }

    //Auto-scroll
    output.scrollTop = output.scrollHeight;
}

/*
    Rock-Paper-Scissors Mini Game
    Handles player input, computer choice, and result display.
*/
function setupRPS() {

    //Get button elements
    const buttons = document.querySelectorAll(".rps-btn");

    //Get result display elements
    const playerText = document.getElementById("player-choice");
    const computerText = document.getElementById("computer-choice");
    const outcomeText = document.getElementById("rps-outcome");

    //If the game is not on this page, stop the function
    if (!buttons.length) return;

    //Add click listeners to each button
    buttons.forEach(button => {
        button.addEventListener("click", () => {

            //Player choice from data attribute
            const playerChoice = button.getAttribute("data-choice");

            //Computer randomly selects rock/paper/scissors
            const options = ["rock", "paper", "scissors"];
            const computerChoice = options[Math.floor(Math.random() * 3)];

            //Update displayed choices
            playerText.textContent = "You chose: " + playerChoice;
            computerText.textContent = "Computer chose: " + computerChoice;

            //Determine outcome
            let result = "";

            if (playerChoice === computerChoice) {
                result = "Draw";
            } else if (
                   (playerChoice === "rock" && computerChoice === "scissors") ||
                   (playerChoice === "paper" && computerChoice === "rock") ||
                   (playerChoice === "scissors" && computerChoice === "paper")
            ) {
                result = "You win!";
            } else {
                result = "You Lose!";
            }

            //Display result
            outcomeText.textContent = "Result: " + result;
        });
    });
}

/*
    Initialize Global Scripts
    Starts the live neon clock once the page has fully loaded.
 */
window.addEventListener("DOMContentLoaded", () => {
    startClock();
    setupQuoteFetcher();
    setupTerminal();
    setupRPS();
});




















