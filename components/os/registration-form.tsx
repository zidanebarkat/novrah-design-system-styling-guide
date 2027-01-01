'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle, UserPlus } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { StatefulButton } from '@/components/ui/stateful-button'
import { BUSINESS_WORLDS } from '@/lib/os/data'
import { readPrefs } from '@/lib/os/store'
import { SocialProof } from './social-proof'

type Draft = {
  name: string
  email: string
  business: string
  world: string
  password: string
  terms: boolean
}

type FieldKey = 'name' | 'email' | 'business' | 'password' | 'terms'

const FIELD_IDS: Record<FieldKey, string> = {
  name: 'register-name',
  email: 'register-email',
  business: 'register-business',
  password: 'register-password',
  terms: 'register-terms',
}

const WORLD_ITEMS = BUSINESS_WORLDS.map((world) => ({ value: world.id, label: world.name }))

const INITIAL: Draft = {
  name: '',
  email: '',
  business: '',
  world: 'barber',
  password: '',
  terms: false,
}

function validate(draft: Draft): Partial<Record<FieldKey, string>> {
  const errors: Partial<Record<FieldKey, string>> = {}
  if (draft.name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) errors.email = 'Enter a valid work email.'
  if (draft.business.trim().length < 2) errors.business = 'Enter your business name.'
  if (draft.password.length < 8) errors.password = 'Use at least 8 characters.'
  if (!draft.terms) errors.terms = 'Accept the terms to continue.'
  return errors
}

const FIELD_CLASS = 'h-10 rounded-input border-outline bg-surface-secondary px-3'

export function RegistrationForm() {
  const [draft, setDraft] = useState<Draft>(INITIAL)
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [celebrating, setCelebrating] = useState(false)
  const [done, setDone] = useState(false)

  // The register screen sits outside the app shell, so it applies the saved theme itself.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', readPrefs()?.theme !== 'light')
  }, [])

  const errors = submitted ? validate(draft) : {}
  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((previous) => ({ ...previous, [key]: value }))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    const issues = validate(draft)
    const firstInvalid = (Object.keys(issues) as FieldKey[])[0]
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus()
      return
    }

    setPending(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setPending(false)
    setCelebrating(true)
    await new Promise((resolve) => setTimeout(resolve, 700))
    setCelebrating(false)
    setDone(true)
  }

  const world = BUSINESS_WORLDS.find((item) => item.id === draft.world) ?? BUSINESS_WORLDS[0]

  return (
    <div className="min-h-screen w-full bg-surface">
      <div className="grid min-h-screen w-full lg:grid-cols-[1.05fr_1fr]">
        <section
          aria-labelledby="register-title"
          className="flex flex-col justify-between gap-10 px-5 py-8 sm:px-10 lg:px-14 lg:py-10"
        >
          <header className="flex items-center justify-between gap-4">
            <Link
              href="/overview"
              className="flex items-center gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-control bg-royal-violet font-display text-base font-extrabold text-white-pure"
              >
                N
              </span>
              <span className="font-display text-title-lg leading-none tracking-tight text-on-surface">
                NOVRAH
              </span>
            </Link>
            <Link
              href="/overview"
              className="flex items-center gap-1.5 rounded-control text-label-sm text-on-surface-secondary transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to workspace
            </Link>
          </header>

          <div className="mx-auto flex w-full max-w-md flex-col gap-10">
            {done ? (
              <div className="flex flex-col items-start gap-4 rounded-feature border border-outline-subtle bg-surface-secondary p-6">
                <span className="grid size-12 place-items-center rounded-full bg-success-soft text-on-success-soft ring-1 ring-success/30">
                  <CheckCircle size={22} weight="fill" aria-hidden="true" />
                </span>
                <h1
                  id="register-title"
                  className="font-display text-headline-md text-on-surface"
                  tabIndex={-1}
                >
                  {draft.business} is ready to launch
                </h1>
                <p className="text-body-md text-on-surface-secondary">
                  {draft.name.split(' ')[0]}, your {world.name.toLowerCase()} workspace is drafted
                  with one branch, a starter catalogue and the Exception Engine enabled. Open the
                  demo workspace to keep configuring it.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="action"
                    nativeButton={false}
                    render={<Link href="/overview" />}
                  >
                    Open the demo workspace
                    <ArrowRight data-icon="inline-end" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDraft(INITIAL)
                      setSubmitted(false)
                      setCelebrating(false)
                      setDone(false)
                    }}
                  >
                    Register another business
                  </Button>
                </div>
                <p className="text-label-sm text-on-surface-secondary">
                  Preview build — this form validates locally and does not create an account yet.
                </p>
              </div>
            ) : (
              <div className="flex flex-col">
                <p className="font-mono text-eyebrow text-on-surface-secondary uppercase">
                  New workspace
                </p>
                <h1
                  id="register-title"
                  className="mt-3 font-display text-headline-lg text-balance text-on-surface md:text-display lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.035em]"
                >
                  Launch your operating system
                </h1>
                <p className="mt-3 text-pretty text-body-md text-on-surface-secondary">
                  Set up branches, chairs, services and rules in one pass, then run every location
                  from a single control center.
                </p>

                <form onSubmit={submit} noValidate className="mt-8">
                  <FieldGroup className="gap-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field data-invalid={errors.name ? true : undefined}>
                        <FieldLabel htmlFor={FIELD_IDS.name}>Full name</FieldLabel>
                        <Input
                          id={FIELD_IDS.name}
                          name="name"
                          autoComplete="name"
                          placeholder="Amine Cherif"
                          value={draft.name}
                          onChange={(event) => update('name', event.target.value)}
                          aria-invalid={errors.name ? true : undefined}
                          aria-describedby={errors.name ? 'register-name-error' : undefined}
                          className={FIELD_CLASS}
                        />
                        <FieldError id="register-name-error">{errors.name}</FieldError>
                      </Field>

                      <Field data-invalid={errors.email ? true : undefined}>
                        <FieldLabel htmlFor={FIELD_IDS.email}>Work email</FieldLabel>
                        <Input
                          id={FIELD_IDS.email}
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          placeholder="amine@novrah.studio"
                          value={draft.email}
                          onChange={(event) => update('email', event.target.value)}
                          aria-invalid={errors.email ? true : undefined}
                          aria-describedby={errors.email ? 'register-email-error' : undefined}
                          className={FIELD_CLASS}
                        />
                        <FieldError id="register-email-error">{errors.email}</FieldError>
                      </Field>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field data-invalid={errors.business ? true : undefined}>
                        <FieldLabel htmlFor={FIELD_IDS.business}>Business name</FieldLabel>
                        <Input
                          id={FIELD_IDS.business}
                          name="business"
                          autoComplete="organization"
                          placeholder="NOVRAH Studio"
                          value={draft.business}
                          onChange={(event) => update('business', event.target.value)}
                          aria-invalid={errors.business ? true : undefined}
                          aria-describedby={errors.business ? 'register-business-error' : undefined}
                          className={FIELD_CLASS}
                        />
                        <FieldError id="register-business-error">{errors.business}</FieldError>
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="register-world">Business type</FieldLabel>
                        <Select
                          items={WORLD_ITEMS}
                          value={draft.world}
                          onValueChange={(value) => {
                            if (value) update('world', value)
                          }}
                        >
                          <SelectTrigger
                            id="register-world"
                            className="h-10 w-full rounded-input border-outline bg-surface-secondary"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {WORLD_ITEMS.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <FieldDescription>
                          Seeds the default services, chairs and rules.
                        </FieldDescription>
                      </Field>
                    </div>

                    <Field data-invalid={errors.password ? true : undefined}>
                      <FieldLabel htmlFor={FIELD_IDS.password}>Password</FieldLabel>
                      <Input
                        id={FIELD_IDS.password}
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        placeholder="At least 8 characters"
                        value={draft.password}
                        onChange={(event) => update('password', event.target.value)}
                        aria-invalid={errors.password ? true : undefined}
                        aria-describedby={
                          errors.password ? 'register-password-error' : 'register-password-hint'
                        }
                        className={FIELD_CLASS}
                      />
                      {errors.password ? (
                        <FieldError id="register-password-error">{errors.password}</FieldError>
                      ) : (
                        <FieldDescription id="register-password-hint">
                          Minimum 8 characters. You can invite your team after activation.
                        </FieldDescription>
                      )}
                    </Field>

                    <Field orientation="horizontal" data-invalid={errors.terms ? true : undefined}>
                      <Checkbox
                        id={FIELD_IDS.terms}
                        checked={draft.terms}
                        onCheckedChange={(checked) => update('terms', Boolean(checked))}
                        aria-invalid={errors.terms ? true : undefined}
                        aria-describedby={errors.terms ? 'register-terms-error' : undefined}
                      />
                      <FieldLabel htmlFor={FIELD_IDS.terms} className="font-normal">
                        I agree to the Terms of Service and the Privacy Policy.
                      </FieldLabel>
                    </Field>
                    <FieldError id="register-terms-error">{errors.terms}</FieldError>

                    <StatefulButton
                      type="submit"
                      size="lg"
                      phase={done || celebrating ? 'success' : pending ? 'loading' : 'idle'}
                      pendingLabel="Creating workspace…"
                      successLabel="Workspace created"
                      className="w-full sm:w-auto"
                    >
                      <UserPlus data-icon="inline-start" aria-hidden="true" />
                      Create workspace
                    </StatefulButton>
                  </FieldGroup>
                </form>

                <p className="mt-6 text-body-sm text-on-surface-secondary">
                  Already running NOVRAH?{' '}
                  <Link
                    href="/overview"
                    className="rounded font-label text-novrah-blue underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Open the demo workspace
                  </Link>
                </p>
                <p className="mt-2 text-label-sm text-on-surface-secondary">
                  Preview build — this form validates locally and does not create an account yet.
                </p>
              </div>
            )}

            <div className="lg:hidden">
              <SocialProof />
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 text-label-sm text-on-surface-secondary">
            <span>© {new Date().getFullYear()} NOVRAH Business OS</span>
            <span>Setif · Algiers</span>
          </footer>
        </section>

        <aside className="sticky top-0 hidden h-screen flex-col overflow-hidden border-s border-outline-subtle bg-surface-secondary lg:flex">
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <Image
              src="/images/register-studio.png"
              alt="A dark NOVRAH studio interior with barber chairs lit by warm amber light at night"
              fill
              priority
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 [background:linear-gradient(180deg,rgba(5,6,8,0.55)_0%,rgba(5,6,8,0.1)_28%,transparent_55%,var(--surface-secondary)_100%)]"
            />
            <p className="absolute top-6 start-8 font-mono text-label-sm tracking-[0.16em] text-white-soft uppercase">
              The control center for service businesses
            </p>
          </div>

          <div className="relative shrink-0 px-4 pt-2 pb-6">
            <SocialProof />
          </div>
        </aside>
      </div>
    </div>
  )
}
