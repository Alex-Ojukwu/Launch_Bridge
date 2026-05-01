'use client'

import { useActionState, useEffect, useRef, useState } from 'react'

type MessageState = { error: string } | undefined

interface Props {
  action: (state: MessageState, formData: FormData) => Promise<MessageState>
}

export default function MessageForm({ action }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined)
  const [formKey, setFormKey] = useState(0)
  const prevPending = useRef(false)

  useEffect(() => {
    if (prevPending.current && !pending && !state?.error) {
      setFormKey((k) => k + 1)
    }
    prevPending.current = pending
  }, [pending, state])

  return (
    <div className="border-t border-black/8 bg-white px-4 py-3">
      <form key={formKey} action={formAction} className="flex gap-2 items-end">
        <textarea
          name="content"
          required
          rows={2}
          placeholder="Write a message…"
          className="flex-1 px-3 py-2.5 rounded-xl border border-black/10 bg-background text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-colors"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              e.currentTarget.form?.requestSubmit()
            }
          }}
        />
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors shrink-0"
        >
          {pending ? '…' : 'Send'}
        </button>
      </form>
      {state?.error && (
        <p className="text-xs text-red-600 mt-1.5">{state.error}</p>
      )}
    </div>
  )
}
