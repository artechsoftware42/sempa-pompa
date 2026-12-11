"use client";
import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent } from "react";
import HumanVerification from '@/components/security/HumanVerification';
import {useSiteRouting} from '@/components/routing/RoutingProvider';
import {newsletterEmail} from '@/lib/content/newsletter';
import {useChromeContent} from "@/components/layout/ChromeContent";
import { FiCheck } from "react-icons/fi";

export default function NewsletterSubscription({
  requireValidInput = false,
  variant = "default",
  className = "",
}: {
  requireValidInput?: boolean;
  variant?: "default" | "foundry";
  /** Kept for older callers; sizing is shared across every page. */
  scaled?: boolean;
  className?: string;
}) {
  const theme = variant === "foundry" ? {
    "--newsletter-text": "#b51f2c",
    "--newsletter-accent": "#e30a17",
    "--newsletter-hover": "#bb0813",
    "--newsletter-consent": "#8f2630",
    "--newsletter-border": "#d99ba0",
  } as CSSProperties : undefined;
  const {locale,canonical}=useSiteRouting(),copy=useChromeContent().chrome_newsletter;
  const [siteKey,setSiteKey]=useState(""),[token,setToken]=useState(""),[resetKey,setResetKey]=useState(0),[busy,setBusy]=useState(false);
  const sendLock=useRef(false),honeypot=useRef<HTMLInputElement>(null);
  const formId = useId();
  const titleId = `${formId}-title`;
  const emailId = `${formId}-email`;
  const feedbackId = `${formId}-feedback`;
  const [email, setEmail] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: string;
    field?: "email" | "consent";
    error?: boolean;
  } | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const validEmail = Boolean(newsletterEmail(email));
  useEffect(()=>{if(!consentAccepted)return;let live=true;const controller=new AbortController();fetch('/api/newsletter',{signal:controller.signal,cache:'no-store'}).then(response=>{if(!response.ok)throw Error();return response.json();}).then(body=>{if(live)setSiteKey(body.siteKey??'');}).catch(()=>{});return()=>{live=false;controller.abort();};},[consentAccepted]);
  async function submitSubscription(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(sendLock.current)return;
    if (!email.trim()) {
      setFeedback({ message: copy.email, field: "email" });
      emailRef.current?.focus();
    } else if (
      emailRef.current?.validity.typeMismatch ||
      !newsletterEmail(email)
    ) {
      setFeedback({
        message: copy.email,
        field: "email",
      });
      emailRef.current?.focus();
    } else if (!consentAccepted) {
      setFeedback({
        message:
          copy.consent,
        field: "consent",
      });
      consentRef.current?.focus();
    } else {
      if(!token){setFeedback({message:copy.verify,error:true});return;}
      sendLock.current=true;setBusy(true);setFeedback(null);
      try{const response=await fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json','x-form-locale':locale,'x-turnstile-token':token},body:JSON.stringify({email,consent:true,source:canonical,website:honeypot.current?.value??''})});const body=await response.json();if(!response.ok)throw Error(body.error??copy.error);setFeedback({message:copy.success});setEmail('');setConsentAccepted(false);}catch(error){setFeedback({message:error instanceof Error?error.message:copy.error,error:true});}finally{sendLock.current=false;setBusy(false);setToken('');setResetKey(value=>value+1);}
    }
  }
  return (
    <section
      data-newsletter
      data-newsletter-variant={variant}
      style={theme}
      className={`relative left-1/2 max-md:touch-pan-y max-md:touch-pinch-zoom mt-[calc(60*var(--newsletter-spacing-unit,var(--standard-unit,1px)))] w-[min(1200px,83.333333vw)] -translate-x-1/2 font-sans tracking-normal [font-weight:410]! [font-stretch:125%]! [font-variation-settings:'wght'_410,'wdth'_125]! ${className}`}
      aria-labelledby={titleId}
      lang={locale}
    >
      <form
        data-newsletter-form
        className="grid! min-h-[76px] grid-cols-1 items-center gap-5 rounded-lg bg-[#f7f7f7] p-6 md:grid-cols-[212px_minmax(0,1fr)_135px] md:py-5 xl:grid-cols-[212px_308px_135px_minmax(0,1fr)] xl:gap-[29px] xl:px-[26px] xl:py-2"
        noValidate
        onSubmit={submitSubscription}
      >
        <h2
          id={titleId}
          className="m-0 min-w-0 whitespace-pre-line [overflow-wrap:anywhere] text-[28px]! leading-none! font-[410]! text-[var(--newsletter-text,#0d5792)]! md:text-[30px]!"
        >
          {copy.title}
        </h2>
        <label className="sr-only" htmlFor={emailId}>
          {copy.emailLabel}
        </label>
        <input
          ref={emailRef}
          id={emailId}
          className="h-[45px] w-full min-w-0 rounded-lg border-0 bg-white px-[25px] py-[3px] font-[inherit]! text-[15px]! leading-none! text-[var(--newsletter-text,#0d5792)]! backdrop-blur-[30px] placeholder:text-[var(--newsletter-text,#0d5792)] placeholder:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--newsletter-accent,#005eff)]"
          type="email"
          autoComplete="email"
          placeholder={copy.emailPlaceholder}
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setFeedback(null);
          }}
          aria-invalid={feedback?.field === "email"}
          aria-describedby={
            feedback?.field === "email" ? feedbackId : undefined
          }
        />
        <button
          className="h-[45px] cursor-pointer rounded-lg border-0 bg-[var(--newsletter-accent,#005eff)] px-3 py-[3px] whitespace-normal [overflow-wrap:anywhere] font-[inherit]! text-[15px]! leading-none! text-white! hover:enabled:bg-[var(--newsletter-hover,#004bd1)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--newsletter-accent,#005eff)] disabled:cursor-not-allowed disabled:opacity-100"
          type="submit"
          disabled={busy || (requireValidInput && (!validEmail || !consentAccepted))}
        >
          {busy?copy.sending:copy.submit}
        </button>
        <label
          className="flex! min-w-0 cursor-pointer items-start gap-[10px] text-[13px]! leading-[1.3]! text-[var(--newsletter-consent,#27272a)]! md:col-span-3 xl:col-auto xl:leading-[1.15]!"
          lang={locale}
        >
          <span className="relative size-[18px] shrink-0">
            <input
              ref={consentRef}
              className="peer m-0 block! size-[18px] cursor-pointer appearance-none rounded-[4px] border border-[var(--newsletter-border,#9eb7d0)] bg-white checked:border-[var(--newsletter-accent,#005eff)] checked:bg-[var(--newsletter-accent,#005eff)] hover:border-[var(--newsletter-accent,#005eff)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--newsletter-accent,#005eff)]"
              type="checkbox"
              required
              checked={consentAccepted}
              onChange={(event) => {
                setConsentAccepted(event.target.checked);
                setToken("");
                setFeedback(null);
              }}
              aria-invalid={feedback?.field === "consent"}
              aria-describedby={
                feedback?.field === "consent" ? feedbackId : undefined
              }
            />
            <FiCheck
              aria-hidden="true"
              className="pointer-events-none absolute top-[2px] left-[2px] hidden size-[14px] text-white peer-checked:block"
            />
          </span>
          <span className="min-w-0 [overflow-wrap:anywhere]">{copy.consentText}</span>
        </label>
        <input ref={honeypot} type="text" name="website" autoComplete="off" tabIndex={-1} aria-hidden="true" className="hidden"/>
      </form>
      {consentAccepted&&<div data-newsletter-verification className="mt-4 flex min-w-0 justify-center"><HumanVerification enabled={consentAccepted} action="newsletter" siteKey={siteKey} locale={locale} resetKey={resetKey} onTokenChange={setToken}/></div>}
      <p
        id={feedbackId}
        className="relative mt-[10px] empty:hidden text-[13px]! leading-[1.3]! text-[var(--newsletter-text,#0d5792)]! data-[error=true]:text-[#9b3131]! md:px-[26px]"
        data-error={Boolean(feedback?.field || feedback?.error)}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        lang={locale}
      >
        {feedback?.message}
      </p>
    </section>
  );
}
