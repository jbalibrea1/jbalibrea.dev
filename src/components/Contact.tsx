import { useEffect, useRef, useState } from 'react';
import type { SubmitEvent } from 'react';

const TURNSTILE_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: { sitekey: string; callback: (token: string) => void },
  ) => string;
  reset: (widgetId?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type ContactProps = {
  contactEndpoint: string;
  turnstileSiteKey: string;
};

export default function Contact({
  contactEndpoint,
  turnstileSiteKey,
}: ContactProps) {
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const [token, setToken] = useState('');
  const [responseMessage, setResponseMessage] = useState({
    text: '',
    isError: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const renderWidget = () => {
      if (!window.turnstile || !turnstileRef.current || widgetId.current)
        return;
      widgetId.current = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        callback: setToken,
      });
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    let script = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SRC}"]`,
    );
    if (!script) {
      script = document.createElement('script');
      script.src = TURNSTILE_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', renderWidget);
    return () => script?.removeEventListener('load', renderWidget);
  }, [turnstileSiteKey]);

  const handleSubmissionError = (error: unknown) => {
    if (error instanceof Error && error.name === 'AbortError') {
      setResponseMessage({
        text: 'Tiempo de espera agotado. Intenta de nuevo.',
        isError: true,
      });
    } else {
      setResponseMessage({
        text:
          error instanceof Error && error.message
            ? error.message
            : 'Error al enviar el mensaje',
        isError: true,
      });
    }
  };

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = formData.get('name') as string;

    if (!token) {
      setResponseMessage({
        text: 'Completa la verificación antes de enviar.',
        isError: true,
      });
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: formData.get('email'),
          message: formData.get('message'),
          botcheck: formData.get('botcheck') ? true : '',
          token,
        }),
        signal: controller.signal,
      });

      const res = await response.json();

      if (!response.ok || !res.success) {
        throw new Error(res.message || 'Error en el envío');
      }

      setResponseMessage({
        text: 'Mensaje enviado correctamente. ¡Gracias por tu mensaje! En caso de ser necesario me pondré en contacto contigo lo antes posible.',
        isError: false,
      });
      form.reset();

      setTimeout(() => {
        setResponseMessage({ text: '', isError: false });
      }, 10000);
    } catch (err) {
      handleSubmissionError(err);
    } finally {
      clearTimeout(timeoutId);
      window.turnstile?.reset(widgetId.current);
      setToken('');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" id="contact-form">
      <div className="space-y-1.5">
        <label
          htmlFor="contact-name"
          className="block font-mono text-xs uppercase tracking-wider text-text-subtle"
        >
          Nombre
        </label>
        <input
          id="contact-name"
          placeholder="Tu nombre"
          type="text"
          name="name"
          autoComplete="name"
          required
          className="w-full rounded-xl border border-border-color bg-bg-color px-4 py-2.5 text-sm text-text-color placeholder:text-text-subtle transition focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
        />
      </div>
      <div className="space-y-1.5">
        <label
          htmlFor="contact-email"
          className="block font-mono text-xs uppercase tracking-wider text-text-subtle"
        >
          Email
        </label>
        <input
          id="contact-email"
          placeholder="tu@email.com"
          type="email"
          name="email"
          autoComplete="email"
          required
          className="w-full rounded-xl border border-border-color bg-bg-color px-4 py-2.5 text-sm text-text-color placeholder:text-text-subtle transition focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
        />
      </div>
      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="block font-mono text-xs uppercase tracking-wider text-text-subtle"
        >
          Mensaje
        </label>
        <textarea
          id="contact-message"
          placeholder="Cuéntame en qué te puedo ayudar…"
          name="message"
          required
          rows={5}
          className="min-h-[140px] max-h-[280px] w-full resize-y rounded-xl border border-border-color bg-bg-color px-4 py-2.5 text-sm text-text-color placeholder:text-text-subtle transition focus:border-accent focus:outline-hidden focus:ring-2 focus:ring-accent/20"
        />
      </div>
      <input
        type="checkbox"
        name="botcheck"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <div ref={turnstileRef} />
      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-bg px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="size-4 animate-spin"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
        )}
        {loading ? 'Enviando…' : 'Enviar mensaje'}
      </button>
      {responseMessage.text && (
        <p
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            responseMessage.isError
              ? 'border-red-300 bg-red-50 text-red-800 dark:border-red-800/60 dark:bg-red-950/60 dark:text-red-200'
              : 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-200'
          }`}
        >
          {responseMessage.text}
        </p>
      )}
    </form>
  );
}
