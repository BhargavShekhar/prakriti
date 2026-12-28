import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Welcome, GoogleIcon, Password } from "./welcome";
import { RiArrowRightLine, RiUser3Line } from "@remixicon/react";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Button } from "../../../components/ui/button";
import { useSignup } from "../hooks/use-signup";
import { useGoogleSignin } from "../hooks/use-google-signin";

type SignupValues = {
  username: string;
  grade: string;
  school: string;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type SignupErrors = Partial<Record<keyof SignupValues, string>>;

const initialValues: SignupValues = {
  name: "",
  username: "",
  school: "",
  grade: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export function SignupForm() {
  const [student, setStudent] = useState(true);
  const navigate = useNavigate();
  const [values, setValues] = useState<SignupValues>(initialValues);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const signupMutation = useSignup();
  const googleMutation = useGoogleSignin();

  function switchMode(isStudent: boolean) {
    setStudent(isStudent);
    setFormError(null);
    setErrors({});
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function validate(v: SignupValues): SignupErrors {
    const next: SignupErrors = {};

    if (!v.name.trim()) next.name = "Name is required";

    if (student) {
      if (!/^[a-zA-Z0-9_]{3,24}$/.test(v.username.trim()))
        next.username = "Use 3–24 letters, numbers or underscores";
      if (!v.school.trim()) next.school = "Enter your school or group";
      if (!v.grade.trim()) next.grade = "Enter your class";
    } else if (!v.email.trim()) {
      next.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(v.email)) {
      next.email = "Enter a valid email address";
    }

    if (!v.password) {
      next.password = "Password is required";
    } else if (v.password.length < 8) {
      next.password = "Password must be at least 8 characters";
    }

    if (!v.confirmPassword) {
      next.confirmPassword = "Please confirm your password";
    } else if (v.confirmPassword !== v.password) {
      next.confirmPassword = "Passwords do not match";
    }

    return next;
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      const field = e.currentTarget.elements.namedItem(firstError);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    signupMutation.mutate(
      {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        ...(student && {
          username: values.username.trim(),
          school: values.school.trim(),
          grade: values.grade.trim(),
        }),
      },
      {
        onSuccess: () => navigate("/", { replace: true }),
        onError: (error) => setFormError(error.message),
      },
    );
  }

  function handleGoogleSignin() {
    setFormError(null);
    googleMutation.mutate(undefined);
  }

  return (
    <Welcome signup>
      <h1>Join the explorers</h1>
      <div className="auth-mode">
        <button type="button" aria-pressed={student} onClick={() => switchMode(true)}>
          <RiUser3Line size={17} /> Student
        </button>
        <button type="button" aria-pressed={!student} onClick={() => switchMode(false)}>
          Email account
        </button>
      </div>
      <p id="account-visibility">
        {student
          ? "Your username appears on the leaderboard. Pick a nickname like river_owl without your real name or school. Your first name, school and class are for researchers."
          : "Register with your email address."}
      </p>
      <form onSubmit={handleSubmit} noValidate>
        <div className={student ? "auth-fields paired" : "auth-fields"}>
          <div className="grid gap-2">
            <Label htmlFor="name">{student ? "First name" : "Name"}</Label>
            <Input
              id="name"
              aria-invalid={!!errors.name}
              name="name"
              type="text"
              placeholder="Your name"
              value={values.name}
              onChange={handleChange}
            />
            {errors.name && (
              <p role="alert" className="text-sm text-destructive">
                {errors.name}
              </p>
            )}
          </div>

          {student ? (
            (["username", "school", "grade"] as const).map((key) => (
              <div key={key} className="grid gap-2">
                <Label htmlFor={key}>
                  {{ username: "Username on Ranks", school: "School or group", grade: "Class" }[key]}
                </Label>
                <Input
                  name={key}
                  id={key}
                  aria-describedby={key === "username" ? "account-visibility" : undefined}
                  aria-invalid={!!errors[key]}
                  value={values[key]}
                  onChange={handleChange}
                  maxLength={{ username: 24, school: 100, grade: 20 }[key]}
                />
                {errors[key] && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors[key]}
                  </p>
                )}
              </div>
            ))
          ) : (
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                aria-invalid={!!errors.email}
                name="email"
                type="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={handleChange}
              />
              {errors.email && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.email}
                </p>
              )}
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Password
              placeholder="8+ characters"
              id="password"
              aria-invalid={!!errors.password}
              name="password"
              autoComplete="new-password"
              value={values.password}
              onChange={handleChange}
            />
            {errors.password && (
              <p role="alert" className="text-sm text-destructive">
                {errors.password}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="confirm-password">Confirm password</Label>
            <Password
              id="confirm-password"
              aria-invalid={!!errors.confirmPassword}
              name="confirmPassword"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={handleChange}
            />
            {errors.confirmPassword && (
              <p role="alert" className="text-sm text-destructive">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {student && (
            <p className="text-sm text-muted-foreground">
              Keep your login safe. Student passwords can’t be reset.
            </p>
          )}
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
            disabled={signupMutation.isPending || googleMutation.isPending}
          >
            {signupMutation.isPending ? "Creating account..." : "Create account"}
            <RiArrowRightLine className="size-5" />
          </Button>
          <div className="or">or</div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={signupMutation.isPending || googleMutation.isPending}
            onClick={handleGoogleSignin}
          >
            <GoogleIcon />
            {googleMutation.isPending ? "Connecting..." : "Continue with Google"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/sign-in" className="text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </Welcome>
  );
}
