import { useMemo, useState } from "react";
import * as Sentry from "@sentry/react";
import { PasswordInput } from "./components/PasswordInput";
import { validatePassword } from "@/shared/utils/validatePassword";

type FormStatus = "idle" | "success" | "error" | "locked";

const MAX_ATTEMPTS = 3;

const isEmailValid = (email: string) => {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(email);
};

export function LoginDemo() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [attempts, setAttempts] = useState(0);
  const [emailTouched, setEmailTouched] = useState(false);

  const pwdResult = useMemo(() => validatePassword(password), [password]);

  const isFormValid =
    isEmailValid(email) && pwdResult.isValid && status !== "locked";
  const attemptsLeft = Math.max(0, MAX_ATTEMPTS - attempts);
  const showEmailError =
    emailTouched && email.length > 0 && !isEmailValid(email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "locked") return;

    if (!isFormValid) {
      setStatus("error");
      return;
    }

    if (email.toLowerCase() === "demo@example.com") {
      setStatus("success");
      Sentry.setUser({ email, id: "demo-user-123" });
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (nextAttempts >= MAX_ATTEMPTS) {
      setStatus("locked");
    } else {
      setStatus("error");
    }
  };

  const isDisabled = status === "locked";

  const handleLogout = () => {
    Sentry.setUser(null);
    setStatus("idle");
    setEmail("");
    setPassword("");
    setAttempts(0);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto p-4 space-y-4 border rounded"
    >
      <div className="space-y-1">
        <label htmlFor="email" className="font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          aria-label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setEmailTouched(true)}
          className={`border rounded px-2 py-1 w-full ${
            showEmailError ? "border-red-500" : ""
          }`}
          disabled={isDisabled}
          autoComplete="off"
          placeholder="demo@example.com"
        />
      </div>

      <div className="space-y-1">
        <span className="font-medium">Password</span>
        <PasswordInput
          value={password}
          onChange={setPassword}
          showRequirements={true}
          disabled={isDisabled}
        />
      </div>

      <button
        type="submit"
        className={`px-3 py-2 rounded text-white ${
          isFormValid ? "bg-blue-600" : "bg-gray-400"
        }`}
        disabled={!isFormValid || isDisabled}
      >
        Login
      </button>

      {status === "success" && (
        <div className="p-2 rounded bg-green-100 text-green-700">
          <p>Login Successful</p>
          <p>{email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 px-3 py-1 rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
          >
            Logout
          </button>
        </div>
      )}

      {status === "error" && (
        <div className="p-2 rounded bg-yellow-100 text-yellow-700">
          <p>Invalid credentials</p>
          <p>Attempts left: {attemptsLeft}</p>
        </div>
      )}

      {status === "locked" && (
        <div className="p-2 rounded bg-red-100 text-red-700">
          <p>Too many failed attempts</p>
        </div>
      )}
    </form>
  );
}
