const RANDOM_QUOTE_API_URL = 'https://motivational-spark-api.vercel.app/api/quotes/random'
const quoteDisplayElement = document.getElementById('quoteDisplay')
const quoteInputElement = document.getElementById('quoteInput')
const timerElement = document.getElementById('timer')
const startButtonElement = document.getElementById('startButton')
const timeStatElement = document.getElementById('time')
const wpmElement = document.getElementById('wpm')
const accuracyElement = document.getElementById('accuracy')
const GAME_DURATION_SECONDS = 60
const TARGET_QUOTES = 10

quoteInputElement.addEventListener('input', () => {
    if (!gameActive || gameEnded) return

    const arrayQuote = quoteDisplayElement.querySelectorAll('span')
    const arrayValue = quoteInputElement.value.split('')

    let correct = true
    arrayQuote.forEach((characterSpan, index) => {
        const character = arrayValue[index]
        if (character == null) {
            characterSpan.classList.remove('correct')
            characterSpan.classList.remove('incorrect')
            correct = false
        } else if (character === characterSpan.innerText) {
            characterSpan.classList.add('correct')
            characterSpan.classList.remove('incorrect')
        } else {
            characterSpan.classList.remove('correct')
            characterSpan.classList.add('incorrect')
            correct = false
        }
    })
    if (correct) handleQuoteCompleted()
})

function getRandomQuote() {
    return fetch(RANDOM_QUOTE_API_URL)
        .then(response => response.json())
        .then(data => data.quote)
}

async function renderNewQuote() {
    const quote = await getRandomQuote();
    quoteDisplayElement.innerHTML = ''
    quote.split('').forEach(character => {
        const characterSpan = document.createElement('span')
        characterSpan.innerText = character
        quoteDisplayElement.appendChild(characterSpan)
    })
    quoteInputElement.value = null
    quoteInputElement.disabled = false
    quoteInputElement.focus()
    quoteStartTime = new Date()
}

let startTime
let timerIntervalId
let gameEnded = false
let gameActive = false
let quoteStartTime
let completedQuotes = 0
let totalWpm = 0
let totalTypedChars = 0
let totalCorrectChars = 0

function getWordCount(text) {
    return text.trim().split(/\s+/).filter(Boolean).length
}

function getCorrectCharsCount() {
    return quoteDisplayElement.querySelectorAll('span.correct').length
}

function updateStatsDisplay(elapsedTime) {
    const safeElapsed = Math.max(0, elapsedTime)
    const averageWpm = completedQuotes > 0 ? totalWpm / completedQuotes : 0
    const accuracy = totalTypedChars > 0 ? (totalCorrectChars / totalTypedChars) * 100 : 0

    timeStatElement.innerText = String(Math.min(safeElapsed, GAME_DURATION_SECONDS))
    wpmElement.innerText = averageWpm.toFixed(1)
    accuracyElement.innerText = accuracy.toFixed(1)
}

function handleQuoteCompleted() {
    const quoteText = quoteDisplayElement.innerText
    const quoteWords = getWordCount(quoteText)
    const secondsForQuote = Math.max(1, Math.floor((new Date() - quoteStartTime) / 1000))
    const quoteWpm = quoteWords / (secondsForQuote / 60)

    completedQuotes += 1
    totalWpm += quoteWpm
    totalTypedChars += quoteInputElement.value.length
    totalCorrectChars += quoteText.length

    updateStatsDisplay(getTimerTime())

    if (completedQuotes >= TARGET_QUOTES) {
        endGame('target-completed', false)
        return
    }

    renderNewQuote()
}

function endGame(reason, includeCurrentQuoteStats = true) {
    if (gameEnded) return

    gameEnded = true
    gameActive = false
    clearInterval(timerIntervalId)
    quoteInputElement.disabled = true
    startButtonElement.disabled = false
    startButtonElement.innerText = 'Play Again'
    if (includeCurrentQuoteStats) {
        totalTypedChars += quoteInputElement.value.length
        totalCorrectChars += getCorrectCharsCount()
    }
    updateStatsDisplay(getTimerTime())

    if (reason === 'target-completed') {
        timerElement.innerText = 'Completed 10 quotes'
        return
    }

    timerElement.innerText = 'Time: 60'
}

function startTimer() {
    timerElement.innerText = 'Time: 0'
    startTime = new Date()
    clearInterval(timerIntervalId)
    timerIntervalId = setInterval(() => {
        const elapsedTime = getTimerTime()
        if (elapsedTime >= GAME_DURATION_SECONDS) {
            endGame('timeout')
            return
        }
        timerElement.innerText = 'Time: ' + elapsedTime
        updateStatsDisplay(elapsedTime)
    }, 1000)
}

function getTimerTime() {
    return Math.floor((new Date() - startTime) / 1000)
}

async function startGame() {
    gameActive = true
    gameEnded = false
    completedQuotes = 0
    totalWpm = 0
    totalTypedChars = 0
    totalCorrectChars = 0
    quoteStartTime = null
    startButtonElement.disabled = true
    startButtonElement.innerText = 'Game Running'
    updateStatsDisplay(0)
    startTimer()
    await renderNewQuote()
}

function setInitialState() {
    clearInterval(timerIntervalId)
    gameActive = false
    gameEnded = false
    completedQuotes = 0
    totalWpm = 0
    totalTypedChars = 0
    totalCorrectChars = 0
    quoteStartTime = null
    quoteDisplayElement.innerText = 'Press Start Game to begin typing.'
    quoteInputElement.value = ''
    quoteInputElement.disabled = true
    timerElement.innerText = 'Press Start to begin'
    startButtonElement.disabled = false
    startButtonElement.innerText = 'Start Game'
    updateStatsDisplay(0)
}

startButtonElement.addEventListener('click', () => {
    if (gameActive) return
    startGame()
})

setInitialState()
