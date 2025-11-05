export class SoundEffects {
  private audioContext: AudioContext | null = null
  private enabled = true

  constructor() {
    if (typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
  }

  async init() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume()
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
  }

  private async playTone(frequency: number, duration: number, volume = 0.3) {
    if (!this.enabled || !this.audioContext) return

    try {
      // Resume AudioContext if suspended
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume()
      }

      const oscillator = this.audioContext.createOscillator()
      const gainNode = this.audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(this.audioContext.destination)

      oscillator.frequency.value = frequency
      oscillator.type = "sine"

      gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration)

      oscillator.start(this.audioContext.currentTime)
      oscillator.stop(this.audioContext.currentTime + duration)
    } catch (error) {
      console.warn('Sound playback failed:', error)
    }
  }

  async playMove() {
    await this.playTone(440, 0.1, 0.2)
  }

  async playCapture() {
    await this.playTone(330, 0.15, 0.25)
    setTimeout(() => this.playTone(220, 0.1, 0.2), 50)
  }

  async playCheck() {
    await this.playTone(880, 0.2, 0.3)
  }

  async playCheckmate() {
    await this.playTone(660, 0.3, 0.3)
    setTimeout(() => this.playTone(550, 0.3, 0.3), 150)
    setTimeout(() => this.playTone(440, 0.4, 0.3), 300)
  }

  playGameStart() {
    this.playTone(523, 0.15, 0.2)
    setTimeout(() => this.playTone(659, 0.15, 0.2), 100)
    setTimeout(() => this.playTone(784, 0.2, 0.2), 200)
  }

  playIllegalMove() {
    this.playTone(200, 0.1, 0.15)
  }
}

export const soundEffects = new SoundEffects()
