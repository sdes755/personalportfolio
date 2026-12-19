import { useRef, useState } from "react"
import { useForm } from "react-hook-form"
import emailjs from "@emailjs/browser"
import { profile } from "@/data/profile"
import { cn } from "@/lib/utils"
import SendButton, { type SendPhase } from "@/components/sections/SendButton"

interface FormData {
  name: string
  email: string
  subject: string
  message: string
}

/** Let the plane finish its flight before the label settles on "Sent". */
const FLIGHT_MS = 950
const SENT_RESET_MS = 4000
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="field-error">
      {message}
    </p>
  )
}

export default function Contact() {
  const [phase, setPhase] = useState<SendPhase>("idle")
  const [result, setResult] = useState<"success" | "error" | null>(null)
  const resetTimer = useRef<number | undefined>(undefined)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>()

  const onSubmit = async (data: FormData) => {
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

    window.clearTimeout(resetTimer.current)
    setResult(null)
    setPhase("flying")
    const flight = wait(FLIGHT_MS)

    if (!serviceId || !templateId || !publicKey) {
      console.warn("EmailJS environment variables are not configured.")
      await flight
      setPhase("error")
      setResult("error")
      return
    }

    try {
      const templateParams = {
        from_name: data.name,
        from_email: data.email,
        subject: data.subject,
        message: data.message,
      }
      await Promise.all([emailjs.send(serviceId, templateId, templateParams, publicKey), flight])
      setPhase("sent")
      setResult("success")
      reset()
      resetTimer.current = window.setTimeout(() => setPhase("idle"), SENT_RESET_MS)
    } catch (error) {
      console.error("Error sending email:", error)
      await flight
      setPhase("error")
      setResult("error")
    }
  }

  const fieldProps = (name: keyof FormData) => ({
    id: `contact-${name}`,
    className: "field-input",
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  })

  return (
    <div className="contact">
      <p className="contact-intro">
        Have a question, an idea, or just want to say hi? Leave a note.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="contact-grid">
        <div className="field">
          <label htmlFor="contact-name" className="field-label">
            Name
          </label>
          <input
            autoComplete="name"
            {...fieldProps("name")}
            {...register("name", {
              validate: (v) => v.trim().length > 0 || "Name is required",
            })}
          />
          <FieldError id="contact-name-error" message={errors.name?.message} />
        </div>

        <div className="field">
          <label htmlFor="contact-email" className="field-label">
            Email
          </label>
          <input
            type="email"
            autoComplete="email"
            {...fieldProps("email")}
            {...register("email", {
              required: "Email is required",
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
            })}
          />
          <FieldError id="contact-email-error" message={errors.email?.message} />
        </div>

        <div className="field is-wide">
          <label htmlFor="contact-subject" className="field-label">
            Subject
          </label>
          <input
            {...fieldProps("subject")}
            {...register("subject", {
              validate: (v) => v.trim().length > 0 || "Subject is required",
            })}
          />
          <FieldError id="contact-subject-error" message={errors.subject?.message} />
        </div>

        <div className="field is-wide">
          <label htmlFor="contact-message" className="field-label">
            Message
          </label>
          <textarea
            rows={4}
            {...fieldProps("message")}
            {...register("message", {
              validate: (v) =>
                v.trim().length === 0
                  ? "Message is required"
                  : v.trim().length >= 10 || "At least 10 characters, please",
            })}
          />
          <FieldError id="contact-message-error" message={errors.message?.message} />
        </div>

        <div className="field is-wide form-actions">
          <SendButton phase={phase} />
          <p
            role="status"
            aria-live="polite"
            className={cn("form-status", result === "error" && "is-error")}
          >
            {result === "success" && <span className="sr-only">Message sent.</span>}
            {result === "error" && (
              <>
                That didn&apos;t go through. Please try again, or email me at{" "}
                <a href={`mailto:${profile.email}`}>{profile.email}</a>.
              </>
            )}
          </p>
        </div>
      </form>
    </div>
  )
}
