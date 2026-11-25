import Link from "next/link";
import { Suspense } from "react";
import { signUp } from "@/app/actions/auth";
import { AuthCard } from "@/components/AuthCard";
import { PasswordField } from "@/components/PasswordField";
import { QueryMessage } from "@/components/QueryMessage";
import { fieldClass } from "@/components/formStyles";
import { SubmitButton } from "@/components/SubmitButton";

export const metadata = {
  title: "Sign up | Sining Banwa",
};

export default function SignUpPage({ searchParams }) {
  return (
    <AuthCard
      title="Create an account"
      description="You must confirm your email before you can log in."
    >
      <Suspense fallback={null}>
        <QueryMessage searchParams={searchParams} />
      </Suspense>
      <form action={signUp} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="text-sm font-medium">
              First name
            </label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              maxLength={60}
              required
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="middleName" className="text-sm font-medium">
              Middle name <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="middleName"
              name="middleName"
              type="text"
              autoComplete="additional-name"
              maxLength={60}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="lastName" className="text-sm font-medium">
              Last name
            </label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              maxLength={60}
              required
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="suffix" className="text-sm font-medium">
              Suffix <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="suffix"
              name="suffix"
              type="text"
              placeholder="Jr., Sr., III"
              maxLength={10}
              className={fieldClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="phone" className="text-sm font-medium">
            Phone number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="09XX XXX XXXX"
            maxLength={30}
            required
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required className={fieldClass} />
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <PasswordField id="password" name="password" autoComplete="new-password" minLength={8} />
        </div>
        <div>
          <label htmlFor="confirmPassword" className="text-sm font-medium">
            Confirm password
          </label>
          <PasswordField id="confirmPassword" name="confirmPassword" autoComplete="new-password" minLength={8} />
        </div>
        <SubmitButton className="w-full">Sign up</SubmitButton>
      </form>
      <p className="mt-4 text-sm text-muted">
        Already confirmed?{" "}
        <Link href="/login" className="text-brand hover:underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}