export interface WidgetOptions {
  businessId: string
  apiUrl: string
  primaryColor: string
  position: 'left' | 'right'
  initialMessage: string
  title: string
  agentName: string
  showBranding: boolean
}

interface RemoteWidgetConfig {
  primaryColor?: string
  position?: 'left' | 'right'
  initialMessage?: string
  title?: string
  agentName?: string
  showBranding?: boolean
}

interface ApiMessageResponse {
  reply: string
  intent?: string
  mentionedProducts?: Array<{ id: number; name: string }>
}

export class ChatWidget {
  private container!: HTMLElement
  private toggleButton!: HTMLButtonElement
  private panel!: HTMLElement
  private messagesEl!: HTMLElement
  private inputEl!: HTMLInputElement
  private sendButton!: HTMLButtonElement
  private typingIndicator!: HTMLElement
  private sessionId?: string
  private config: WidgetOptions

  constructor(config: WidgetOptions) {
    this.config = config
  }

  async init() {
    this.buildWidget()
    await this.loadConfig()
  }

  private buildWidget() {
    this.container = document.createElement('div')
    this.container.className = `nexa-widget-container ${this.config.position}`

    this.toggleButton = document.createElement('button')
    this.toggleButton.className = 'nexa-widget-toggle'
    this.toggleButton.type = 'button'
    this.toggleButton.textContent = 'Chat'
    this.toggleButton.addEventListener('click', () => this.togglePanel())

    this.panel = document.createElement('div')
    this.panel.className = 'nexa-widget-panel'

    const header = document.createElement('div')
    header.className = 'nexa-widget-header'
    header.innerHTML = `
      <div class="nexa-widget-header-title">
        <strong>${this.config.title}</strong>
        <span>${this.config.agentName}</span>
      </div>
      <button type="button" class="nexa-widget-close">✕</button>
    `

    const headerClose = header.querySelector('.nexa-widget-close') as HTMLButtonElement
    headerClose.addEventListener('click', () => this.togglePanel(false))

    this.messagesEl = document.createElement('div')
    this.messagesEl.className = 'nexa-widget-messages'

    this.typingIndicator = document.createElement('div')
    this.typingIndicator.className = 'nexa-widget-typing-indicator hidden'
    this.typingIndicator.textContent = 'NEXA está escribiendo...'

    const form = document.createElement('form')
    form.className = 'nexa-widget-form'
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      this.handleSubmit()
    })

    this.inputEl = document.createElement('input')
    this.inputEl.className = 'nexa-widget-input'
    this.inputEl.type = 'text'
    this.inputEl.placeholder = 'Escribe tu mensaje...'
    this.inputEl.autocomplete = 'off'

    this.sendButton = document.createElement('button')
    this.sendButton.type = 'submit'
    this.sendButton.className = 'nexa-widget-send'
    this.sendButton.textContent = 'Enviar'

    form.append(this.inputEl, this.sendButton)

    this.panel.append(header, this.messagesEl, this.typingIndicator, form)
    this.container.append(this.toggleButton, this.panel)
    document.body.appendChild(this.container)

    this.addMessage('system', this.config.initialMessage)
    this.applyColor()
    this.applyPosition()
  }

  private applyColor() {
    this.container.style.setProperty('--nexa-primary', this.config.primaryColor)
  }

  private applyPosition() {
    this.container.classList.remove('left', 'right')
    this.container.classList.add(this.config.position)
  }

  private async loadConfig() {
    await this.loadRemoteConfig()
  }

  private togglePanel(open?: boolean) {
    const isOpen = open ?? !this.panel.classList.contains('open')
    if (isOpen) {
      this.panel.classList.add('open')
      this.toggleButton.setAttribute('aria-expanded', 'true')
      this.inputEl.focus()
    } else {
      this.panel.classList.remove('open')
      this.toggleButton.setAttribute('aria-expanded', 'false')
    }
  }

  private addMessage(sender: 'user' | 'assistant' | 'system', text: string) {
    const message = document.createElement('div')
    message.className = `nexa-widget-message ${sender}`
    message.textContent = text
    this.messagesEl.appendChild(message)
    this.scrollToBottom()
  }

  private scrollToBottom() {
    requestAnimationFrame(() => {
      this.messagesEl.scrollTop = this.messagesEl.scrollHeight
    })
  }

  private showTyping(show: boolean) {
    this.typingIndicator.classList.toggle('hidden', !show)
    if (show) this.scrollToBottom()
  }

  private getRequestPayload(message: string) {
    const businessPublicId = this.config.businessId || 'demo-business'
    const payload = {
      businessPublicId,
      sessionId: this.getSessionId(),
      message,
      businessContext: `widget_title: ${this.config.title}\nagent_name: ${this.config.agentName}`,
      knowledgeChunks: [],
      products: []
    }
    console.log('[NEXA Widget] getRequestPayload', payload)
    return payload
  }

  private getSessionId() {
    if (this.sessionId) return this.sessionId

    const storageKey = `nexa_widget_session_${this.config.businessId}`
    const existingSession = window.localStorage.getItem(storageKey)
    if (existingSession) {
      this.sessionId = existingSession
      return existingSession
    }

    const newSession = typeof crypto?.randomUUID === 'function'
      ? crypto.randomUUID()
      : `nexa-${Date.now()}-${Math.random().toString(36).slice(2)}`

    window.localStorage.setItem(storageKey, newSession)
    this.sessionId = newSession
    return newSession
  }

  private async handleSubmit() {
    const text = this.inputEl.value.trim()
    if (!text) return

    this.addMessage('user', text)
    this.inputEl.value = ''
    this.inputEl.disabled = true
    this.sendButton.disabled = true
    this.showTyping(true)

    try {
      const response = await this.sendMessage(text)
      this.addMessage('assistant', response.reply || 'Lo siento, no pude procesar tu pregunta en este momento.')
    } catch (error) {
      this.addMessage('assistant', 'Error al enviar el mensaje. Intenta de nuevo más tarde.')
      console.error('[NEXA Widget] Error en la API:', error)
    } finally {
      this.inputEl.disabled = false
      this.sendButton.disabled = false
      this.inputEl.focus()
      this.showTyping(false)
    }
  }

  private async sendMessage(message: string): Promise<ApiMessageResponse> {
    const url = `${this.config.apiUrl}/api/widget/messages`
    const payload = this.getRequestPayload(message)
    console.log('[NEXA Widget] Sending POST', url, 'payload', payload)
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    console.log('[NEXA Widget] Response status', response.status)
    const text = await response.clone().text()
    console.log('[NEXA Widget] Response body', text)

    if (!response.ok) {
      throw new Error(`Widget API error ${response.status}: ${text}`)
    }

    return response.json()
  }

  private async loadRemoteConfig() {
    try {
      const url = `${this.config.apiUrl.replace(/\/$/, '')}/api/widget/config/${encodeURIComponent(this.config.businessId)}`
      const response = await fetch(url)
      if (!response.ok) return
      const remoteConfig = (await response.json()) as RemoteWidgetConfig
      this.applyRemoteConfig(remoteConfig)
    } catch {
      // Si no existe el endpoint, seguimos con los valores locales
    }
  }

  private applyRemoteConfig(remoteConfig: RemoteWidgetConfig) {
    if (remoteConfig.primaryColor) this.config.primaryColor = remoteConfig.primaryColor
    if (remoteConfig.position) {
      this.config.position = remoteConfig.position
      this.applyPosition()
    }
    if (remoteConfig.initialMessage) {
      this.config.initialMessage = remoteConfig.initialMessage
      this.messagesEl.innerHTML = ''
      this.addMessage('system', this.config.initialMessage)
    }
    if (remoteConfig.title) {
      this.config.title = remoteConfig.title
      const titleEl = this.panel.querySelector('.nexa-widget-header-title strong')
      if (titleEl) titleEl.textContent = remoteConfig.title
    }
    if (remoteConfig.agentName) {
      this.config.agentName = remoteConfig.agentName
      const subtitleEl = this.panel.querySelector('.nexa-widget-header-title span')
      if (subtitleEl) subtitleEl.textContent = remoteConfig.agentName
    }
    this.config.showBranding = remoteConfig.showBranding ?? this.config.showBranding
    this.applyColor()
  }
}
