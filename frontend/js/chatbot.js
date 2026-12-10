/**
 * AnnadataAI - Voice Assistant & Regional Language Chatbot Client
 * Integrates Web Speech Recognition (Voice In) & Speech Synthesis (Voice Out)
 * Supported Languages: Hindi (hi-IN), English (en-IN), Marathi (mr-IN)
 */

class AnnadataVoiceAssistant {
  constructor() {
    let savedLanguage = 'hl';
    try {
      const storedLanguage = localStorage.getItem('anna_lang');
      if (['en', 'hi', 'hl'].includes(storedLanguage)) savedLanguage = storedLanguage;
    } catch (e) {
      console.warn('[VOICE ASSISTANT] Could not read saved language preference:', e.message);
    }
    this.currentLanguage = savedLanguage;
    this.speechLangCode = savedLanguage === 'en' ? 'en-IN' : 'hi-IN';
    this.isListening = false;
    this.isSpeaking = false;
    this.autoSpeak = false;

    this.recognition = null;
    this.synth = window.speechSynthesis || null;
    this.activeUtterance = null;
    this.activeTargetInputId = 'chat-input';
    this.activeSubmitCallback = null;

    this.initSpeechRecognition();
  }

  /**
   * Initializes Web Speech Recognition provider
   */
  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      this.hasSpeechRecSupport = false;
      return;
    }

    this.hasSpeechRecSupport = true;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = this.speechLangCode;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.updateMicUI(true);
    };

    this.recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const input = document.getElementById(this.activeTargetInputId);
      if (input) {
        input.value = finalTranscript || interimTranscript;
      }
    };

    this.recognition.onerror = (event) => {
      console.warn('[VOICE ASSISTANT] Recognition error:', event.error);
      this.isListening = false;
      this.updateMicUI(false);

      if (typeof ui !== 'undefined') {
        if (event.error === 'not-allowed') {
          ui.showToast('Microphone access denied. Please allow microphone permission.', 'warning');
        } else if (event.error === 'no-speech') {
          ui.showToast('No speech detected. Please speak closer to your microphone.', 'info');
        } else {
          ui.showToast(`Voice input notice: ${event.error}`, 'info');
        }
      }
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.updateMicUI(false);
      const input = document.getElementById(this.activeTargetInputId);
      if (input && input.value.trim().length > 0) {
        if (typeof this.activeSubmitCallback === 'function') {
          this.activeSubmitCallback();
        } else if (typeof window.handleChatSubmit === 'function') {
          window.handleChatSubmit(new Event('submit'));
        }
      }
    };
  }

  /**
   * Toggle Voice Recording (Microphone) for main page or floating widget
   */
  toggleListening(targetInputId = 'chat-input', submitCallback = null) {
    if (!this.hasSpeechRecSupport) {
      if (typeof ui !== 'undefined') {
        ui.showToast('Voice input is not supported on this browser. Please type your question.', 'warning');
      }
      return;
    }

    this.activeTargetInputId = targetInputId;
    this.activeSubmitCallback = submitCallback;

    if (this.isListening) {
      this.recognition.stop();
      this.isListening = false;
      this.updateMicUI(false);
    } else {
      this.stopSpeaking();
      this.recognition.lang = this.speechLangCode;
      try {
        this.recognition.start();
      } catch (e) {
        console.warn('Recognition start exception:', e);
      }
    }
  }

  updateMicUI(listening) {
    const micBtn = document.getElementById('mic-btn');
    const cwMicBtn = document.getElementById('cw-mic-btn');
    const micStatus = document.getElementById('mic-status');

    [micBtn, cwMicBtn].forEach(btn => {
      if (!btn) return;
      if (listening) {
        btn.classList.add('mic-active');
        btn.style.background = '#dc2626';
        btn.style.color = '#ffffff';
        btn.innerHTML = '🔴';
      } else {
        btn.classList.remove('mic-active');
        btn.style.background = 'var(--bg-surface)';
        btn.style.color = 'var(--primary)';
        btn.innerHTML = '🎤';
      }
    });

    if (micStatus) {
      if (listening) {
        micStatus.textContent =
          this.currentLanguage === 'hi'
            ? 'बोलिए, मैं सुन रहा हूँ... (Listening)'
            : this.currentLanguage === 'mr'
              ? 'बोला, मी ऐकत आहे... (Listening)'
              : 'Listening... Speak now';
        micStatus.style.display = 'block';
      } else {
        micStatus.style.display = 'none';
      }
    }
  }

  toggleAutoSpeak() {
    this.autoSpeak = !this.autoSpeak;
    const btn = document.getElementById('auto-speak-btn');
    const cwBtn = document.getElementById('cw-auto-speak');
    [btn, cwBtn].forEach(el => {
      if (!el) return;
      el.className = this.autoSpeak ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
      el.textContent = this.autoSpeak ? '🔊 Auto-Speak: ON' : '🔇 Auto-Speak: OFF';
    });
  }

  /**
   * Text-to-Speech (Voice Output)
   */
  speak(text, langCode = null) {
    if (!this.synth) {
      if (typeof ui !== 'undefined') {
        ui.showToast('Text-to-speech audio is not supported in this browser.', 'warning');
      }
      return;
    }

    this.stopSpeaking();

    const cleanText = String(text || '')
      .replace(/[*_#`~]/g, '')
      .replace(/•/g, ', ')
      .replace(/\n+/g, '. ')
      .trim();

    if (!cleanText) return;

    const targetLang = langCode || this.speechLangCode;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = targetLang;
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    const voices = this.synth.getVoices();
    const matchedVoice = voices.find(v => v.lang.startsWith(targetLang.split('-')[0]));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.updateSpeakerButtons(true);
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.updateSpeakerButtons(false);
    };

    utterance.onerror = (e) => {
      console.warn('[VOICE ASSISTANT] Speech synthesis error:', e);
      this.isSpeaking = false;
      this.updateSpeakerButtons(false);
    };

    this.activeUtterance = utterance;
    this.synth.speak(utterance);
  }

  stopSpeaking() {
    if (this.synth && this.synth.speaking) {
      this.synth.cancel();
      this.isSpeaking = false;
      this.updateSpeakerButtons(false);
    }
  }

  updateSpeakerButtons(speaking) {
    const stopControls = document.querySelectorAll('.tts-stop-btn');
    stopControls.forEach(b => {
      b.style.display = speaking ? 'inline-flex' : 'none';
    });
  }

  /**
   * Switch active language ('hi' | 'en' | 'hl')
   */
  setLanguage(lang) {
    if (!['hi', 'en', 'hl'].includes(lang)) return;
    this.currentLanguage = lang;
    this.speechLangCode = lang === 'en' ? 'en-IN' : 'hi-IN';

    if (this.recognition) {
      this.recognition.lang = this.speechLangCode;
    }

    this.stopSpeaking();
    this.updateLanguageUI();
    if (typeof window.applyLanguage === 'function' && window.i18n.lang() !== lang) {
      window.applyLanguage(lang);
    }
  }

  updateLanguageUI() {
    const lang = this.currentLanguage;

    // Update Main Chatbot Page Language Buttons
    const btnEn = document.getElementById('lang-btn-en');
    const btnHi = document.getElementById('lang-btn-hi');
    const btnHl = document.getElementById('lang-btn-hl');
    if (btnEn && btnHi) {
      btnEn.className = lang === 'en' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
      btnHi.className = lang === 'hi' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
      if (btnHl) btnHl.className = lang === 'hl' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
    }

    // Update Input Placeholder
    const input = document.getElementById('chat-input');
    if (input) {
      input.placeholder =
        lang === 'hi'
          ? 'Fasal, mitti, khaad, sinchai, rog/keet, mausam ya yojna ke baare mein poochein...'
          : lang === 'hl'
            ? 'Fasal, soil, khaad, irrigation, rog/keet, weather ya schemes par sawaal likhein...'
            : 'Ask about crops, soil, fertilizer, irrigation, pests, weather, or schemes...';
    }

    const welcome = document.getElementById('welcome-msg-text');
    if (welcome) {
      welcome.innerHTML = lang === 'hi'
        ? 'नमस्ते किसान भाई! 🙏 मैं आपका <strong>अन्नदाता एआई सहायक</strong> हूँ।<br><br>आप 14 फसलों के रोग, गेहूं/धान समेत दूसरी फसलों की सामान्य खेती, मिट्टी, खाद, सिंचाई, कीट, मौसम और सरकारी योजनाओं के बारे में पूछ सकते हैं।'
        : lang === 'hl'
          ? 'Namaste Kisan Bhai! 🙏 Main aapka <strong>AnnadataAI Kisan Sahayak</strong> hoon.<br><br>Aap 14 supported crops ke rog, wheat/rice samet dusri faslon ki general kheti, soil, khaad, irrigation, pests, weather aur sarkari schemes ke baare mein pooch sakte hain.'
          : 'Hello Farmer! 🙏 I am your <strong>AnnadataAI Kisan Assistant</strong>.<br><br>Ask about diseases in 14 supported crops, general farming for wheat/rice and other crops, soil, fertilizer, irrigation, pests, weather, or government schemes.';
    }

    // Update Quick Prompt Chips on chatbot.html
    const chipsContainer = document.getElementById('quick-chips-container');
    if (chipsContainer) {
      if (lang === 'hi') {
        chipsContainer.innerHTML = `
          <button class="chip" onclick="window.sendQuickPrompt('How do I manage rust in wheat?')">गेहूं का रोग 🌾</button>
          <button class="chip" onclick="window.sendQuickPrompt('Rice crop leaves are turning yellow, what should I check?')">धान के पीले पत्ते 🌱</button>
          <button class="chip" onclick="window.sendQuickPrompt('How can I improve soil health?')">मिट्टी की सेहत 🌍</button>
          <button class="chip" onclick="window.sendQuickPrompt('How should I plan irrigation for my crop?')">सिंचाई योजना 💧</button>
          <button class="chip" onclick="window.sendQuickPrompt('How can I control pests using IPM?')">कीट नियंत्रण 🐛</button>
          <button class="chip" onclick="window.sendQuickPrompt('पीएम किसान और फसल बीमा योजना की जानकारी दें')">सरकारी योजनाएं 🏛️</button>
        `;
      } else if (lang === 'hl') {
        chipsContainer.innerHTML = `
          <button class="chip" onclick="window.sendQuickPrompt('How do I manage rust in wheat?')">Wheat crop rog 🌾</button>
          <button class="chip" onclick="window.sendQuickPrompt('Rice crop leaves are turning yellow, what should I check?')">Rice ke peele patte 🌱</button>
          <button class="chip" onclick="window.sendQuickPrompt('How can I improve soil health?')">Soil health 🌍</button>
          <button class="chip" onclick="window.sendQuickPrompt('How should I plan irrigation for my crop?')">Irrigation plan 💧</button>
          <button class="chip" onclick="window.sendQuickPrompt('How can I control pests using IPM?')">Pest control 🐛</button>
          <button class="chip" onclick="window.sendQuickPrompt('PM-KISAN aur fasal bima yojna ki jankari dein')">Sarkari schemes 🏛️</button>
        `;
      } else {
        chipsContainer.innerHTML = `
          <button class="chip" onclick="window.sendQuickPrompt('How do I manage rust in wheat?')">Wheat disease 🌾</button>
          <button class="chip" onclick="window.sendQuickPrompt('Rice crop leaves are turning yellow, what should I check?')">Rice leaf symptoms 🌱</button>
          <button class="chip" onclick="window.sendQuickPrompt('How can I improve soil health?')">Soil health 🌍</button>
          <button class="chip" onclick="window.sendQuickPrompt('How should I plan irrigation for my crop?')">Irrigation plan 💧</button>
          <button class="chip" onclick="window.sendQuickPrompt('How can I control pests using IPM?')">Pest control 🐛</button>
          <button class="chip" onclick="window.sendQuickPrompt('Tell me about PM-KISAN and crop insurance')">Govt schemes 🏛️</button>
        `;
      }
    }
  }
}

const voiceAssistant = new AnnadataVoiceAssistant();
window.voiceAssistant = voiceAssistant;
