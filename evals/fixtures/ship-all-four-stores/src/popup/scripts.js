// ███████╗██╗  ██╗██╗██╗     ██╗
// ██╔════╝██║ ██╔╝██║██║     ██║
// ███████╗█████╔╝ ██║██║     ██║
// ╚════██║██╔═██╗ ██║██║     ██║
// ███████║██║  ██╗██║███████╗███████╗
// ╚══════╝╚═╝  ╚═╝╚═╝╚══════╝╚══════╝
// Apache License 2.0 (c) 2026 Cezar Augusto and the extension.dev collaborators

async function init() {
  const {quotes = []} = await chrome.storage.local.get('quotes')
  const list = document.getElementById('quotes')

  for (const quote of quotes) {
    const item = document.createElement('li')
    item.textContent = quote.text
    list.append(item)
  }

  document.getElementById('empty').hidden = quotes.length > 0
}

init()
