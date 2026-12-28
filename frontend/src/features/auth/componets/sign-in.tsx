import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate, Link } from "react-router";
import { Welcome, GoogleIcon, Password } from "./welcome";
import { RiArrowRightLine, RiUser3Line } from "@remixicon/react";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Button } from "../../../components/ui/button";
import { useSignin } from "../hooks/use-signin";
import { useGoogleSignin } from "../hooks/use-google-signin";

type SigninValues = {
  email: string;
  password: string;
};

type SigninErrors = Partial<Record<keyof SigninValues, string>>;

const initialValues: SigninValues = {
  email: "",
  password: "",
};

export function SigninForm() {
  const navigate = useNavigate();
  const [values, setValues] = useState<SigninValues>(initialValues);
  const [errors, setErrors] = useState<SigninErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const signinMutation = useSignin();
  const googleMutation = useGoogleSignin();

  // Update one field; clear its error as the user types.
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  // Return an errors object; empty object means valid.
  function validate(v: SigninValues): SigninErrors {
    const next: SigninErrors = {};

    if (!v.email.trim()) {
      next.email = "Username or email is required";
    } else if (v.email.includes("@") && !/^\S+@\S+\.\S+$/.test(v.email)) {
      next.email = "Enter a valid email address";
    }

    if (!v.password) {
      next.password = "Password is required";
    }

    return next;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    signinMutation.mutate(values, {
      onSuccess: () => navigate("/", { replace: true }),
      onError: (error) => setFormError(error.message),
    });
  }

  function handleGoogleSignin() {
    setFormError(null);
    googleMutation.mutate(undefined);
  }

  return (
    <Welcome>
      <h1>Welcome back!</h1>
      <p>Sign in to continue your nature adventure.</p>
      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-fields">
          <div className="grid gap-2">
            <Label htmlFor="email">Username or email</Label>
            <div className="auth-input">
              <RiUser3Line size={20} aria-hidden />
              <Input
                id="email"
                name="email"
                type="text"
                autoComplete="username"
                placeholder="river_owl"
                value={values.email}
                onChange={handleChange}
                aria-invalid={!!errors.email}
              />
            </div>
            {errors.email && (
              <p role="alert" className="text-sm text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Password
              id="password"
              name="password"
              placeholder="Your password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              aria-invalid={!!errors.password}
            />
            {errors.password && (
              <p role="alert" className="text-sm text-destructive">
                {errors.password}
              </p>
            )}
          </div>

          {(formError || googleMutation.error) && (
            <p role="alert" className="text-sm text-destructive">
              {formError ?? googleMutation.error?.message}
            </p>
          )}
        </div>

        <div className="auth-actions">
          <Button
            type="submit"
            className="w-full"
            disabled={signinMutation.isPending || googleMutation.isPending}
          >
            {signinMutation.isPending ? "Signing in..." : "Sign in"}
            <RiArrowRightLine className="size-5" />
          </Button>
          <div className="or">or</div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={signinMutation.isPending || googleMutation.isPending}
            onClick={handleGoogleSignin}
          >
            <GoogleIcon />
            {googleMutation.isPending ? "Connecting..." : "Continue with Google"}
          </Button>
          <p className="text-sm text-muted-foreground">
            New to Prakriti?{" "}
            <Link to="/sign-up" className="text-primary underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </form>
    </Welcome>
  );
}
