const chatWindow = document.getElementById("chat-window");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const themeToggle = document.getElementById("theme-toggle");
const gamesToggle = document.getElementById("games-toggle");
const gamesDropdown = document.getElementById("games-dropdown");
const rpsScoreText = document.getElementById("rps-score");
const rpsButtons = document.querySelectorAll(".rps-button");
const triviaPopup = document.getElementById("trivia-popup");
const triviaQuestionText = document.getElementById("trivia-question");
const triviaButtons = document.querySelectorAll(".trivia-button");
const clearPopup = document.getElementById("clr-popup");
const clearButtons = document.querySelectorAll(".clr-btn");
const centralLeaderboard = document.getElementById("central-leaderboard");
const viewLeaderboardButtons = document.querySelectorAll(".game-leaderboard");
const centralLeaderboardPopup = document.getElementById(
  "central-leaderboard-popup"
);
const diceRollPopup = document.getElementById("dice-roll-popup");
const diceRollResult = document.getElementById("dice-roll-result");
const diceRollPlayBtn = document.getElementById("dice-roll-btn");
const rpsResultText = document.getElementById("rps-result");
const cardFlipBtn = document.getElementById("card-flip-btn");
const numberGuessInput = document.getElementById("number-guess-input");
const numberGuessBtn = document.getElementById("number-guess-btn");
const numberGuessFeedback = document.getElementById("number-guess-feedback");
const clockToggle = document.getElementById("clock-toggle");
const clockPanel = document.getElementById("clock-panel");
const clockTimeDisplay = clockPanel.querySelector(".clock-time");
const clockDateDisplay = clockPanel.querySelector(".clock-date");
const addCountdownBtn = document.getElementById("add-countdown-btn");
const countdownNameInput = document.getElementById("countdown-name");
const countdownDateInput = document.getElementById("countdown-date");
const deleteCountdownPopup = document.getElementById("delete-countdown-popup");
const deleteCountdownMessage = document.getElementById(
  "delete-countdown-message"
);
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
const notesBtn = document.getElementById("notes-btn");
const notesPopup = document.getElementById("notes-popup");
const notesBack = document.getElementById("notes-back");
const notesList = document.getElementById("notes-list");
const downloadNotesBtn = document.getElementById("download-notes");
const qrPopup = document.getElementById("qr-popup");
const qrBtn = document.getElementById("qr-btn");
const qrContainer = document.getElementById("qrcode");
const generateBtn = document.getElementById("qr-generate");
const downloadBtn = document.getElementById("qr-download");
const qrCodeInput = document.getElementById("qr-input");
const qrBack = document.getElementById("qr-back");

let currentCanvas = null;

let rpsWins = 0,
  rpsLosses = 0,
  rpsDraws = 0;
let lastMessages = [];
let numberGuessTarget = 0;
let numberGuessAttempts = 0;
let botAttempts = 0;
let botMin = 1;
let botMax = 10;
let botLastGuess = null;

let countdowns = JSON.parse(localStorage.getItem("countdowns")) || [];
let countdownToDeleteIndex = null;

let shuffledCards = [];
let flippedCards = [];
let botMemory = {};

const triviaQuestions = {
  Science: [
    {
      q: "The scientific name for humans is?",
      options: ["A) Homo Sapliens", "B) Homo Sapiens", "C) Homo Labis"],
      correct: "B",
    },
    {
      q: "What planet is known as the Red Planet?",
      options: ["A) Mars", "B) Venus", "C) Jupiter"],
      correct: "A",
    },
    {
      q: "What gas do plants release during photosynthesis?",
      options: ["A) Oxygen", "B) Carbon Dioxide", "C) Nitrogen"],
      correct: "A",
    },
  ],
  History: [
    {
      q: "Who was the first President of the USA?",
      options: [
        "A) George Washington",
        "B) Abraham Lincoln",
        "C) Thomas Jefferson",
      ],
      correct: "A",
    },
    {
      q: "In which year did WW2 end?",
      options: ["A) 1944", "B) 1945", "C) 1946"],
      correct: "B",
    },
    {
      q: "Which ancient civilization built the Pyramids?",
      options: ["A) Romans", "B) Egyptians", "C) Greeks"],
      correct: "B",
    },
  ],
  Geography: [
    {
      q: "What is the largest ocean on Earth?",
      options: ["A) Atlantic", "B) Indian", "C) Pacific"],
      correct: "C",
    },
    {
      q: "Which country has the most population?",
      options: ["A) China", "B) India", "C) USA"],
      correct: "A",
    },
    {
      q: "Mount Everest is located in which mountain range?",
      options: ["A) Alps", "B) Himalayas", "C) Andes"],
      correct: "B",
    },
  ],
  Math: [
    {
      q: "What is 12 × 12?",
      options: ["A) 124", "B) 144", "C) 154"],
      correct: "B",
    },
    {
      q: "What is the square root of 81?",
      options: ["A) 7", "B) 8", "C) 9"],
      correct: "C",
    },
    {
      q: "Solve: 2³ × 2² =",
      options: ["A) 16", "B) 8", "C) 32"],
      correct: "A",
    },
  ],
};

triviaButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.innerText[0];
    const correct = triviaQuestionText.dataset.correct;
    addBotMessage(
      selected === correct
        ? "Correct! 🎉"
        : `Wrong 😅 The correct answer is ${correct}`
    );
    hidePopUp(triviaPopup);
  });
});

let chatHistory = JSON.parse(localStorage.getItem("chatHistory1")) || [];

chatHistory.forEach((msg) => {
  if (msg.type === "user") addUserMessage(msg.text, false);
  else addBotMessage(msg.text, false);
});
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-theme");
}

sendBtn.addEventListener("click", sendMessage);
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark-theme") ? "dark" : "light"
  );
});

qrBtn.addEventListener("click", () => {
  showPopUp(qrPopup);
});

generateBtn.addEventListener("click", () => {
  qrContainer.innerHTML = "";
  const text = qrCodeInput.value.trim();
  qrCodeInput.innerText = "";

  if (!text) {
    alert("Enter a link or URL!");
    return;
  }

  const qr = new QRCode(qrContainer, {
    text: text,
    width: 200,
    height: 200,
    colorDark: "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H,
  });

  setTimeout(() => {
    const img =
      qrContainer.querySelector("img") || qrContainer.querySelector("canvas");
    if (img.tagName.toLowerCase() === "canvas") {
      currentCanvas = img;
    } else {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      currentCanvas = canvas;
    }
    downloadBtn.disabled = false;
  }, 300);
});

downloadBtn.addEventListener("click", () => {
  if (!currentCanvas) {
    alert(
      "Please provide a URL for processing and make sure you click the generate button 🔳"
    );
    return;
  }

  const link = document.createElement("a");
  link.download = "qrcode.png";
  link.href = currentCanvas.toDataURL("image/png");
  link.click();
});

qrBack.addEventListener("click", () => {
  hidePopUp(qrPopup);
  qrContainer.innerHTML = "Enter URL first";
  qrCodeInput.value = "";
});

clockToggle.addEventListener("click", () => {
  clockPanel.classList.toggle("show");
});

function updateClock() {
  const now = new Date();
  clockTimeDisplay.textContent = `🕒 Time: ${now.toLocaleTimeString()}`;
  clockDateDisplay.textContent = `📅 Date: ${now.toDateString()}`;
}
setInterval(updateClock, 1000);
setInterval(renderClockCountdowns, 60000);
updateClock();

addCountdownBtn.addEventListener("click", () => {
  const name = countdownNameInput.value.trim();
  const dateValue = countdownDateInput.value;

  if (!name) return alert("Please enter a name for your countdown.");
  if (!dateValue) return alert("Please select a date and time.");

  const endTime = new Date(dateValue);
  const now = new Date();

  if (endTime <= now) return alert("Please pick a future date and time.");

  countdowns.push({ name, endTime });
  localStorage.setItem("countdowns", JSON.stringify(countdowns));

  addBotMessage(`Countdown "${name}" set for ${endTime.toLocaleString()}.`);

  hidePopUp(document.getElementById("countdown-popup"));

  renderClockCountdowns();
});

document.addEventListener("click", (e) => {
  if (!clockPanel.contains(e.target) && !clockToggle.contains(e.target)) {
    clockPanel.classList.remove("show");
  }
});

document.getElementById("countdown-back-btn").addEventListener("click", () => {
  hidePopUp(document.getElementById("countdown-popup"));
});

function renderClockCountdowns() {
  const clockPanel = document.getElementById("clock-panel");

  const oldCountdowns = clockPanel.querySelectorAll(".countdown-item, hr");
  oldCountdowns.forEach((el) => el.remove());

  if (countdowns.length === 0) return;

  countdowns.forEach((cd, i) => {
    const now = new Date();
    const timeLeft = new Date(cd.endTime) - now;

    const div = document.createElement("div");
    div.classList.add("countdown-item");

    const textSpan = document.createElement("span");
    if (timeLeft <= 0) {
      textSpan.textContent = `✅ "${cd.name}" countdown finished!`;
      addBotMessage(`Countdown ${cd.name} has finished`);
    } else {
      const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
      const hours = Math.floor((timeLeft / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((timeLeft / (1000 * 60)) % 60);
      textSpan.textContent = `${cd.name}: ${days}d ${hours}h ${mins}m left`;
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "❌";
    deleteBtn.style.marginLeft = "10px";
    deleteBtn.style.background = "transparent";
    deleteBtn.style.border = "none";
    deleteBtn.style.cursor = "pointer";
    deleteBtn.style.color = "red";
    deleteBtn.title = "Delete countdown";

    deleteBtn.addEventListener("click", () => {
      countdownToDeleteIndex = i;
      deleteCountdownMessage.innerText = `Are you sure you want to delete "${cd.name}" countdown?`;
      clockPanel.classList.add("hide");
      showPopUp(deleteCountdownPopup);
    });

    div.appendChild(textSpan);
    div.appendChild(deleteBtn);
    clockPanel.appendChild(div);

    if (i < countdowns.length - 1) {
      const hr = document.createElement("hr");
      clockPanel.appendChild(hr);
    }
  });
}

confirmDeleteBtn.addEventListener("click", () => {
  if (countdownToDeleteIndex !== null) {
    const deleted = countdowns.splice(countdownToDeleteIndex, 1)[0];
    localStorage.setItem("countdowns", JSON.stringify(countdowns));
    renderClockCountdowns();
    addBotMessage(`Countdown "${deleted.name}" deleted.`);
    countdownToDeleteIndex = null;
    hidePopUp(deleteCountdownPopup);
  }
  clockPanel.classList.remove("hide");
});

cancelDeleteBtn.addEventListener("click", () => {
  countdownToDeleteIndex = null;
  clockPanel.classList.remove("hide");
  hidePopUp(deleteCountdownPopup);
});

downloadNotesBtn.addEventListener("click", () => {
  const notes = JSON.parse(localStorage.getItem("notes")) || [];
  if (notes.length === 0) {
    alert("No notes to download!");
    return;
  }

  let content = "";
  notes.forEach((note, idx) => {
    content += `${idx + 1}. ${note.text} (${note.time})\n`;
  });

  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `SmartBot_Notes_${new Date().toLocaleDateString()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

function renderNotesList() {
  const notes = JSON.parse(localStorage.getItem("notes")) || [];
  notesList.innerHTML = "";

  if (notes.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No notes saved 📝";
    notesList.appendChild(li);
    return;
  }

  notes.forEach((note, index) => {
    const li = document.createElement("li");
    li.classList.add("note-item");

    const span = document.createElement("span");
    span.innerHTML = `${note.text} <small>(${note.time})</small>`;
    li.appendChild(span);

    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("delete-note");
    deleteBtn.textContent = "❌";
    deleteBtn.style.marginLeft = "10px";
    deleteBtn.style.background = "transparent";
    deleteBtn.style.border = "none";
    deleteBtn.style.cursor = "pointer";
    deleteBtn.style.color = "red";
    deleteBtn.addEventListener("click", () => {
      deleteNote(index);
    });
    li.appendChild(deleteBtn);

    notesList.appendChild(li);
  });
}

function deleteNote(index) {
  const notes = JSON.parse(localStorage.getItem("notes")) || [];
  notes.splice(index, 1);
  localStorage.setItem("notes", JSON.stringify(notes));
  renderNotesList();
}

notesBtn.addEventListener("click", () => {
  renderNotesList();
  showPopUp(notesPopup);
});

notesBack.addEventListener("click", () => {
  hidePopUp(notesPopup);
});

document.addEventListener("click", (e) => {
  if (!gamesDropdown.contains(e.target) && !gamesToggle.contains(e.target)) {
    gamesDropdown.classList.remove("open");
  }
});

gamesToggle.addEventListener("click", () => {
  gamesDropdown.classList.toggle("open");
});

document.querySelectorAll(".game-card").forEach((card) => {
  const playBtn = card.querySelector(".game-play");
  const lbBtn = card.querySelector(".game-leaderboard");
  const gameId = card.dataset.game;

  playBtn.addEventListener("click", () => {
    const popup = document.getElementById(`${gameId}-popup`);
    gamesDropdown.classList.add("hide");
    showPopUp(popup);
  });

  lbBtn.addEventListener("click", () => {
    centralLeaderboard.classList.toggle("hidden");
  });
});

document.querySelectorAll(".back-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const popup = btn.closest(".popup");
    gamesDropdown.classList.remove("hide");
    hidePopUp(popup);
  });
});

rpsButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const userChoice = button.innerText.split(" ")[0].toLowerCase();
    const choices = ["rock", "paper", "scissors"];
    const botChoice = choices[Math.floor(Math.random() * 3)];
    let resultMsg = "";

    if (userChoice === botChoice) {
      rpsDraws++;
      resultMsg = `Draw 😑 <br /> (${userChoice}<sub>You</sub>, ${botChoice}<sub>Bot</sub>)`;
    } else if (
      (userChoice === "rock" && botChoice === "scissors") ||
      (userChoice === "paper" && botChoice === "rock") ||
      (userChoice === "scissors" && botChoice === "paper")
    ) {
      rpsWins++;
      resultMsg = `You win 🎉 <br /> (${userChoice}<sub>You</sub> beats ${botChoice}<sub>Bot</sub>)`;
    } else {
      rpsLosses++;
      resultMsg = `Bot wins 🤖 <br /> (${botChoice}<sub>Bot</sub> beats ${userChoice}<sub>You</sub>)`;
    }

    rpsResultText.innerHTML = resultMsg;

    updateRpsScore();

    let winner = null;
    if (resultMsg.includes("You win")) winner = "You";
    else if (resultMsg.includes("Bot wins")) winner = "Bot";

    if (winner) updateCentralLeaderboard("Rock Paper Scissors", winner);
  });
});

function updateRpsScore() {
  rpsScoreText.innerHTML = `Score: ${rpsWins} Wins <br /> ${rpsLosses} Losses <br /> ${rpsDraws} Draws`;
}

cardFlipBtn.addEventListener("click", () => {
  flipCardsSetup();
});

function flipCardsSetup() {
  cardFlipUserScore = 0;
  cardFlipBotScore = 0;
  updateFlipScore();

  const cardValues = [
    "🍎",
    "🍌",
    "🍇",
    "🍒",
    "🍎",
    "🍌",
    "🍇",
    "🍒",
    "🍉",
    "🍑",
    "🍉",
    "🍑",
  ];
  const shuffled = cardValues.sort(() => Math.random() - 0.5);

  const grid = document.getElementById("card-flip-cards");
  grid.innerHTML = "";
  flippedCards = [];
  toggleFlipButton(false);
  updateFlipMessage("Game started! Your turn.");

  shuffled.forEach((val) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.value = val;

    const inner = document.createElement("div");
    inner.classList.add("card-inner");
    inner.style.width = "100%";
    inner.style.height = "100%";
    inner.style.transition = "transform 0.6s";
    inner.style.transformStyle = "preserve-3d";
    inner.style.position = "relative";

    const front = document.createElement("div");
    front.classList.add("card-front");
    front.innerText = val;
    front.style.position = "absolute";
    front.style.width = "100%";
    front.style.height = "100%";
    front.style.backfaceVisibility = "hidden";
    front.style.display = "flex";
    front.style.justifyContent = "center";
    front.style.alignItems = "center";
    front.style.fontSize = "1.5rem";
    front.style.background = "#fff";
    front.style.border = "2px solid #333";
    front.style.borderRadius = "8px";
    front.style.transform = "rotateY(180deg)";

    const back = document.createElement("div");
    back.classList.add("card-back");
    back.innerText = "❓";
    back.style.position = "absolute";
    back.style.width = "100%";
    back.style.height = "100%";
    back.style.backfaceVisibility = "hidden";
    back.style.display = "flex";
    back.style.justifyContent = "center";
    back.style.alignItems = "center";
    back.style.fontSize = "1.5rem";
    back.style.background = "#333";
    back.style.color = "#fff";
    back.style.borderRadius = "8px";
    back.style.transform = "rotateY(0deg)";

    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(inner);
    grid.appendChild(card);

    card.addEventListener("click", () => {
      if (flippedCards.length < 2 && !card.classList.contains("flipped")) {
        flipCardUser(card);
      }
    });
  });
}

function flipCardUser(card) {
  const inner = card.querySelector(".card-inner");
  inner.style.transform = "rotateY(180deg)";
  card.classList.add("flipped");
  flippedCards.push(card);
  rememberCard(card);

  if (flippedCards.length === 2) {
    toggleFlipButton(true);
    setTimeout(() => {
      checkMatch("user");
    }, 800);
  }
}

function botPlay() {
  const facedownCards = Array.from(
    document.querySelectorAll("#card-flip-cards .card:not(.flipped)")
  );
  if (facedownCards.length < 2) return;

  toggleFlipButton(true);
  let picks = [];
  for (const val in botMemory) {
    if (botMemory[val].length === 2) {
      picks = [...botMemory[val]];
      break;
    }
  }
  if (picks.length < 2) {
    while (picks.length < 2) {
      const card =
        facedownCards[Math.floor(Math.random() * facedownCards.length)];
      if (!picks.includes(card)) picks.push(card);
    }
  }

  picks.forEach((card, idx) => {
    setTimeout(() => {
      const inner = card.querySelector(".card-inner");
      inner.style.transform = "rotateY(180deg)";
      card.classList.add("flipped");
      flippedCards.push(card);
      rememberCard(card);
      card.scrollIntoView({ behavior: "smooth", block: "center" });

      if (flippedCards.length === 2) {
        setTimeout(() => checkMatch("bot"), 800);
      }
    }, idx * 800);
  });
}

function rememberCard(card) {
  const val = card.dataset.value;
  if (!botMemory[val]) botMemory[val] = [];
  if (!botMemory[val].includes(card)) botMemory[val].push(card);
}

function checkMatch(player) {
  const [card1, card2] = flippedCards;
  if (!card1 || !card2) return;

  if (card1.dataset.value === card2.dataset.value) {
    const val = card1.dataset.value;
    botMemory[val] = [];
    if (player === "user") cardFlipUserScore++;
    else cardFlipBotScore++;

    updateFlipMessage(`✅ ${player === "user" ? "You" : "Bot"} found a match!`);
    updateFlipScore();

    flippedCards = [];
    checkAllFlipped();

    updateCentralLeaderboard(
      "Card Flip Game",
      player === "user" ? "You" : "Bot"
    );

    if (player === "user") setTimeout(botPlay, 1000);
    else toggleFlipButton(false);
  } else {
    updateFlipMessage(
      `❌ ${player === "user" ? "Not a match" : "Bot missed"}.`
    );
    setTimeout(() => {
      card1.querySelector(".card-inner").style.transform = "rotateY(0deg)";
      card2.querySelector(".card-inner").style.transform = "rotateY(0deg)";
      card1.classList.remove("flipped");
      card2.classList.remove("flipped");
      flippedCards = [];
      if (player === "user") setTimeout(botPlay, 1000);
      else toggleFlipButton(false);
    }, 1000);
  }
  const val = card1.dataset.value;
  botMemory[val] = [];
}

function toggleFlipButton(disabled) {
  const btn = document.getElementById("card-flip-btn");
  btn.disabled = disabled;
  btn.style.opacity = disabled ? 0.5 : 1;
  btn.style.cursor = disabled ? "not-allowed" : "pointer";
}

function updateFlipMessage(text) {
  const msg = document.getElementById("flip-cards-message");
  msg.innerText = text;
}

function checkAllFlipped() {
  const allFlipped =
    document.querySelectorAll("#card-flip-cards .card:not(.flipped)").length ===
    0;
  if (allFlipped) {
    updateFlipMessage("🎉 All cards matched! You can restart.");
    toggleFlipButton(false);
  }
}

function updateFlipScore() {
  document.getElementById(
    "flip-user-score"
  ).innerText = `You: ${cardFlipUserScore} ✅`;
  document.getElementById(
    "flip-bot-score"
  ).innerText = `Bot: ${cardFlipBotScore} 🤖`;
}

numberGuessBtn.addEventListener("click", () => {
  const guess = parseInt(numberGuessInput.value);
  if (!guess || guess < 1 || guess > 10) {
    numberGuessFeedback.innerText = "Please enter a number from 1 to 10!";
    return;
  }

  numberGuessInput.value = "";
  numberGuessAttempts++;

  if (guess === numberGuessTarget) {
    numberGuessFeedback.innerText = `🎉 You guessed it in ${numberGuessAttempts} attempt${
      numberGuessAttempts > 1 ? "s" : ""
    }! You win!`;
    updateCentralLeaderboard("Number Guessing Duel", "You", 10);
    toggleNumberGuessBtn(false);
    setTimeout(startNumberGuessGame, 2000);
  } else if (guess < numberGuessTarget) {
    numberGuessFeedback.innerText = `Too low! 🤏 Bot's turn...`;
    setTimeout(botTurn, 800);
  } else {
    numberGuessFeedback.innerText = `Too high! 🔥 Bot's turn...`;
    setTimeout(botTurn, 800);
  }
});

function startNumberGuessGame() {
  numberGuessTarget = Math.floor(Math.random() * 10) + 1;
  numberGuessAttempts = 0;
  botAttempts = 0;
  botMin = 1;
  botMax = 10;
  botLastGuess = null;

  numberGuessInput.value = "";
  numberGuessFeedback.innerText = "Guess a number between 1-10";
  toggleNumberGuessBtn(true);
}

function botTurn() {
  botLastGuess = Math.floor((botMin + botMax) / 2);
  botAttempts++;

  if (botLastGuess === numberGuessTarget) {
    numberGuessFeedback.innerText += ` 🤖 Bot guessed ${botLastGuess} and wins in ${botAttempts} attempt${
      botAttempts > 1 ? "s" : ""
    }!`;
    updateCentralLeaderboard("Number Guessing Duel", "Bot");
    toggleNumberGuessBtn(false);
    setTimeout(startNumberGuessGame, 2000);
  } else {
    numberGuessFeedback.innerText += ` 🤖 Bot guessed ${botLastGuess} and missed!`;

    if (botLastGuess < numberGuessTarget) botMin = botLastGuess + 1;
    else botMax = botLastGuess - 1;
  }
}

function toggleNumberGuessBtn(enabled) {
  numberGuessBtn.disabled = !enabled;
  numberGuessBtn.style.opacity = enabled ? 1 : 0.5;
  numberGuessBtn.style.cursor = enabled ? "pointer" : "not-allowed";
}

function rollDice() {
  const playerRoll = Math.floor(Math.random() * 6) + 1;
  const botRoll = Math.floor(Math.random() * 6) + 1;
  let resultMsg = `You rolled: ${"🎲".repeat(playerRoll)} (${playerRoll})\n`;
  resultMsg += `Bot rolled: ${"🎲".repeat(botRoll)} (${botRoll})\n`;

  if (playerRoll > botRoll) {
    resultMsg += "You win! 🎉";
    updateCentralLeaderboard("Dice Roll Challenge", "You");
  } else if (botRoll > playerRoll) {
    resultMsg += "Bot wins! 🤖";
    updateCentralLeaderboard("Dice Roll Challenge", "Bot");
  } else {
    resultMsg += "It's a draw 😐";
  }
  diceRollResult.innerText = resultMsg;
}

diceRollPlayBtn.addEventListener("click", rollDice);

function sendMessage() {
  const message = userInput.value.trim();
  if (!message) return;
  addUserMessage(message);
  userInput.value = "";
  fakeTyping(() => handleBotReply(message.toLowerCase()));
}

function addUserMessage(msg, save = true) {
  const bubble = document.createElement("div");
  bubble.classList.add("user-bubble");
  bubble.innerText = msg;
  chatWindow.appendChild(bubble);
  scrollToBottom();
  if (save) saveMessage("user", msg);
  lastMessages.push({ type: "user", text: msg });
  if (lastMessages.length > 5) lastMessages.shift();
}

function addBotMessage(msg, save = true) {
  const bubble = document.createElement("div");
  bubble.classList.add("bot-bubble");
  bubble.innerText = msg;
  chatWindow.appendChild(bubble);
  scrollToBottom();
  if (save) saveMessage("bot", msg);
  lastMessages.push({ type: "bot", text: msg });
  if (lastMessages.length > 5) lastMessages.shift();
}

function scrollToBottom() {
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function fakeTyping(callback) {
  const typingBubble = document.createElement("div");
  typingBubble.classList.add("bot-bubble");
  typingBubble.innerText = "SmartBot is typing...";
  chatWindow.appendChild(typingBubble);
  scrollToBottom();
  setTimeout(() => {
    typingBubble.remove();
    callback();
  }, 800 + Math.random() * 700);
}

function respondWithDayInfo() {
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const today = new Date();
  const dayName = days[today.getDay()];

  const funFacts = {
    Sunday:
      "Did you know? Sunday is named after the Sun — a day for rest and reflection ☀️",
    Monday:
      "Fun fact: Monday is the most common day for people to start diets… and break them 😅",
    Tuesday:
      "Trivia time: Tuesday is named after the Norse god of war, Tiw — fierce energy! ⚔️",
    Wednesday:
      "Midweek wisdom: Wednesday is named after Odin (Woden), the Norse god of knowledge 🧠",
    Thursday:
      "Throwback Thursday? It’s actually named after Thor — the god of thunder! ⚡",
    Friday:
      "Feel-good fact: Friday is named after Frigg, the Norse goddess of love 💖",
    Saturday:
      "Saturday is the only day named after a Roman god — Saturn, the god of time ⏳",
  };

  const message = `📅 It's ${dayName}. Happy ${dayName}!\n💡 ${funFacts[dayName]}`;
  addBotMessage(message);
}

function showPopUp(popup) {
  popup.classList.remove("hidden");
  chatWindow.classList.add("blur-background");
}
function hidePopUp(popup) {
  popup.classList.add("hidden");
  chatWindow.classList.remove("blur-background");
}

function showCentralLeaderboard() {
  const leaderboardList = document.getElementById("central-leaderboard-list");
  leaderboardList.innerHTML = "";

  const leaderboard =
    JSON.parse(localStorage.getItem("centralLeaderboard")) || [];

  const grouped = {};
  leaderboard.forEach((entry) => {
    if (!grouped[entry.game]) grouped[entry.game] = [];
    grouped[entry.game].push(entry);
  });

  for (const game in grouped) {
    const gameHeader = document.createElement("li");
    gameHeader.innerHTML = `🎮 <strong>${game}</strong>`;
    leaderboardList.appendChild(gameHeader);

    const players = grouped[game].sort((a, b) => b.score - a.score);

    players.forEach((player) => {
      const liPlayer = document.createElement("li");
      const formattedTime = new Date(player.lastPlayed).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      });
      liPlayer.innerHTML = `👤 ${player.name}: ${player.score} pts <br /> <small>🕒 Last played: ${formattedTime}</small>`;
      leaderboardList.appendChild(liPlayer);
    });

    leaderboardList.appendChild(document.createElement("hr"));
  }
}

function updateCentralLeaderboard(game, winner) {
  let leaderboard =
    JSON.parse(localStorage.getItem("centralLeaderboard")) || [];

  const now = new Date().toISOString();
  let entry = leaderboard.find((e) => e.game === game && e.name === winner);

  if (!entry) {
    leaderboard.push({ game, name: winner, score: 1, lastPlayed: now });
  } else {
    entry.score++;
    entry.lastPlayed = now;
  }

  localStorage.setItem("centralLeaderboard", JSON.stringify(leaderboard));
}

function hideCentralLeaderboard() {
  document.getElementById("central-leaderboard-popup").classList.add("hidden");
}

document.querySelectorAll(".game-leaderboard").forEach((btn) => {
  btn.addEventListener("click", showCentralLeaderboard);
});

function handleBotReply(input) {
  if (
    input.includes("clear") ||
    input.includes("reset") ||
    input.includes("new chat")
  ) {
    clearChat();
    return;
  }
  if (input.includes("quiz") || input.includes("trivia")) {
    showPopUp(triviaPopup);
    const categories = Object.keys(triviaQuestions);
    const cat = categories[Math.floor(Math.random() * categories.length)];
    const q =
      triviaQuestions[cat][
        Math.floor(Math.random() * triviaQuestions[cat].length)
      ];
    triviaQuestionText.innerText = q.q;
    triviaQuestionText.dataset.correct = q.correct;
    triviaButtons.forEach((btn, idx) => (btn.innerText = q.options[idx]));
    addBotMessage(`Trivia Time! 🎯 Category: ${cat}`);
    return;
  }
  if (input.startsWith("calculate")) {
    const expr = input.replace("calculate", "").trim();
    if (!expr) {
      addBotMessage("Please input calculate then expreeion e.g calculate 2+2");
      return;
    } else {
      try {
        const res = eval(expr);
        addBotMessage(`The result is ${res}🧮`);
      } catch (e) {
        addBotMessage("Sorry, I don't understand that expression 😅");
      }
      return;
    }
  }
  if (
    input.toLowerCase().startsWith("add note") ||
    input.toLowerCase().startsWith("add note")
  ) {
    const noteText = input.replace(/^add notes?/, "").trim();
    if (!noteText) {
      addBotMessage("Please provide text to save as note.");
      return;
    }
    let notes = JSON.parse(localStorage.getItem("notes")) || [];
    const now = new Date();
    notes.push({
      text: noteText,
      time: now.toLocaleString(),
    });
    localStorage.setItem("notes", JSON.stringify(notes));
    addBotMessage(`Note saved ✅`);
    return;
  }
  if (input.includes("my notes") || input.includes("view notes")) {
    addBotMessage("Check the notes icon 📝 at the header controls");
    return;
  }

  if (input.includes("add countdown")) {
    showPopUp(document.getElementById("countdown-popup"));
    return addBotMessage("Sure! Let's set up your countdown ⏳");
  }

  if (input.includes("day")) {
    respondWithDayInfo();
    return;
  }

  if (input.includes("time")) {
    const now = new Date();
    const time = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    addBotMessage(`🕒 The current time is ${time}`);
    return;
  }

  if (input.includes("date")) {
    const now = new Date();
    const date = now.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    addBotMessage(`📅 Today's date is ${date}`);
    return;
  }

  const responses = {
    hello: ["Hey there! 👋🏾", "Hi! How's it going?"],
    "hi there": [
      "Hello! I'm SmartBot 🤖, under heavy development",
      "Hi friend 👋🏾, please excuse my bugs!",
    ],
    "hi there": [
      "Hello, I'm SmartBot; your companion and game master😊",
      "Hi 👋🏾, how can I help you today",
    ],
    name: ["Hi, I'm SmartBot 🤖", "Hello, SmartBot is ready 🫡"],
    "how are you": [
      "I'm a bot, but feeling great! 🤖",
      "Doing well, thanks for asking!",
    ],
    bye: ["Goodbye! Have a great day! 👋🏾", "See you later!"],
    help: [
      "Try hello 👋🏾",
      "Type joke or game 🎮",
      "Type clear to reset chat 🧹",
      "Try countdown to set countdowns ⌛",
    ],
    game: ["Click on the games dropdown ⏷ menu for games"],
    thanks: ["Thanks! Keep an eye out for updates 🔨"],
    fine: ["Nice to hear you're doing well 🙂"],
    sick: ["Sorry to hear that 🤒 Seek help if needed 🏥"],
    joke: [
      "Why do programmers hate nature? Too many bugs 😅🐛",
      "Why do Java developers wear glasses? Because they don't C#! 😂",
    ],
    quiz: ["Trivia time! 🎯"],
  };
  for (let keyword in responses) {
    if (input.includes(keyword)) {
      const possibleReplies = responses[keyword];
      const reply =
        possibleReplies[Math.floor(Math.random() * possibleReplies.length)];
      if (
        lastMessages.length > 1 &&
        lastMessages[lastMessages.length - 2].type === "user"
      ) {
        addBotMessage(
          `Remember earlier you said: "${
            lastMessages[lastMessages.length - 2].text
          }"`
        );
      }
      addBotMessage(reply);
      return;
    }
  }
  addBotMessage("I didn't understand that 😅. Still under development 🏗️");
}

function saveMessage(type, text) {
  chatHistory.push({ type, text });
  localStorage.setItem("chatHistory1", JSON.stringify(chatHistory));
}

function clearChat() {
  showPopUp(clearPopup);
}

clearButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.innerText.toLowerCase() === "yes") {
      chatWindow.innerHTML = "";
      lastMessages = [];
      chatHistory = [];
      rpsWins = 0;
      rpsLosses = 0;
      rpsDraws = 0;
      rpsScores = [
        { name: "You", score: 0 },
        { name: "Bot", score: 0 },
      ];
      countdowns = [];
      localStorage.removeItem("countdowns");
      localStorage.removeItem("notes");
      localStorage.removeItem("chatHistory1");
      localStorage.removeItem("rpsLeaderboard");
      centralLeaderboard.innerHTML =
        '<div class="game-header">🏆 Central Leaderboard</div><ul id="central-leaderboard-list"></ul>';
      localStorage.removeItem("centralLeaderboard");
      updateRpsScore();
      renderClockCountdowns();
      hidePopUp(clearPopup);
      addBotMessage("Chat history cleared 🧹 => fresh start");
    } else hidePopUp(clearPopup);
  });
});
updateRpsScore();
startNumberGuessGame();
renderClockCountdowns();
updateClock();
