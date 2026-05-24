import { useEffect, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ButtonGroup } from "@/components/ui/button-group"

type Mode = "stopwatch" | "timer"

function formatTime(milliseconds: number) {
  const totalCentiseconds = Math.floor(milliseconds / 10)
  const minutes = Math.floor(totalCentiseconds / 6000)
  const seconds = Math.floor((totalCentiseconds % 6000) / 100)
  const centiseconds = totalCentiseconds % 100

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`
}

export function App() {
  const [mode, setMode] = useState<Mode>("stopwatch")

  const [stopwatchMs, setStopwatchMs] = useState(0)
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false)

  const [timerInputSeconds, setTimerInputSeconds] = useState("60")
  const initialTimerMs = useMemo(() => {
    const parsed = Number(timerInputSeconds)
    if (!Number.isFinite(parsed) || parsed < 0) {
      return 0
    }
    return Math.floor(parsed * 1000)
  }, [timerInputSeconds])
  const [timerMs, setTimerMs] = useState(60000)
  const [isTimerRunning, setIsTimerRunning] = useState(false)

  useEffect(() => {
    if (!isStopwatchRunning) {
      return
    }

    const interval = setInterval(() => {
      setStopwatchMs((current) => current + 10)
    }, 10)

    return () => clearInterval(interval)
  }, [isStopwatchRunning])

  useEffect(() => {
    if (!isTimerRunning) {
      return
    }

    const interval = setInterval(() => {
      setTimerMs((current) => {
        const next = current - 10
        if (next <= 0) {
          clearInterval(interval)
          setIsTimerRunning(false)
          return 0
        }
        return next
      })
    }, 10)

    return () => clearInterval(interval)
  }, [isTimerRunning])

  const switchToStopwatch = () => {
    setMode("stopwatch")
    setIsTimerRunning(false)
  }

  const switchToTimer = () => {
    setMode("timer")
    setIsStopwatchRunning(false)
  }

  const startTimer = () => {
    if (timerMs <= 0) {
      setTimerMs(initialTimerMs)
    }
    if (initialTimerMs > 0 || timerMs > 0) {
      setIsTimerRunning(true)
    }
  }

  const resetTimer = () => {
    setIsTimerRunning(false)
    setTimerMs(initialTimerMs)
  }

  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Stopwatch Timer</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <ButtonGroup>
              <Button onClick={switchToStopwatch} variant={mode === "stopwatch" ? "default" : "outline"}>
                Stopwatch
              </Button>
              <Button onClick={switchToTimer} variant={mode === "timer" ? "default" : "outline"}>
                Timer
              </Button>
            </ButtonGroup>

          </div>

          {mode === "stopwatch" ? (
            <section className="space-y-3">
              <h2>Stopwatch</h2>
              <p className="text-3xl font-bold">{formatTime(stopwatchMs)}</p>

              <div className="flex gap-2">
                <Button onClick={() => setIsStopwatchRunning(true)} disabled={isStopwatchRunning}>
                  Start
                </Button>
                <Button onClick={() => setIsStopwatchRunning(false)} variant="outline" disabled={!isStopwatchRunning}>
                  Pause
                </Button>
                <Button
                  onClick={() => {
                    setIsStopwatchRunning(false)
                    setStopwatchMs(0)
                  }}
                  variant="secondary"
                >
                  Reset
                </Button>
              </div>
            </section>
          ) : (
            <section className="space-y-3">
              <h2>Timer</h2>
              <p className="text-3xl font-bold">{formatTime(timerMs)}</p>

              <label htmlFor="timer-seconds">Seconds</label>
              <Input
                id="timer-seconds"
                type="number"
                min="0"
                step="1"
                value={timerInputSeconds}
                onChange={(event) => {
                  const next = event.target.value
                  setTimerInputSeconds(next)
                  if (!isTimerRunning) {
                    const parsed = Number(next)
                    setTimerMs(Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed * 1000) : 0)
                  }
                }}
              />

              <div className="flex gap-2">
                <Button onClick={startTimer} disabled={isTimerRunning || timerMs <= 0}>
                  Start
                </Button>
                <Button onClick={() => setIsTimerRunning(false)} variant="outline" disabled={!isTimerRunning}>
                  Pause
                </Button>
                <Button onClick={resetTimer} variant="secondary">
                  Reset
                </Button>
              </div>
            </section>
          )}
        </CardContent>
      </Card>
    </main>
  )
}

export default App
