import type { Metadata } from 'next'
import { RegistrationForm } from '@/components/os/registration-form'

export const metadata: Metadata = {
  title: 'Create your workspace — NOVRAH Business OS',
  description:
    'Register a NOVRAH Business OS workspace for your service business: branches, chairs, services, people and rules in one control center.',
}

export default function RegisterPage() {
  return <RegistrationForm />
}
