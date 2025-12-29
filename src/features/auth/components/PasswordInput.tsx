import { useEffect, useMemo, useState } from "react";
import { validatePassword } from "@/shared/utils/validatePassword";

export type PasswordInputProps = {
  value: string;
  onChange: (value: string) => void;
  showRequirements: boolean;
  disabled?: boolean;
};

export function PasswordInput({
  value,
  onChange,
  showRequirements,
  disabled = false,
}: PasswordInputProps) {
  const [internalValue, setInternalValue] = useState<string>(value);
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  const result = useMemo(
    () => validatePassword(internalValue),
    [internalValue]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setInternalValue(next);
    onChange(next);
  };

  const getStrengthColor = (strength: string): string => {
    if (strength === "strong") return "bg-green-500";
    if (strength === "medium") return "bg-yellow-500";
    return "bg-red-500";
  };

  const strengthColor = getStrengthColor(result.strength);

  const reqs = [
    { label: "at least 12 characters", pass: internalValue.length >= 12 },
    { label: "uppercase letter", pass: /[A-Z]/.test(internalValue) },
    { label: "lowercase letter", pass: /[a-z]/.test(internalValue) },
    { label: "number", pass: /\d/.test(internalValue) },
    {
      label: "special character",
      pass: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(internalValue),
    },
  ];

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <input
          aria-label="Password"
          type={visible ? "text" : "password"}
          value={internalValue}
          onChange={handleChange}
          className="border rounded px-2 py-1"
          disabled={disabled}
          autoComplete="off"
        />
        <button
          type="button"
          aria-label="Toggle visibility"
          onClick={() => setVisible((v) => !v)}
          className="border rounded px-2 py-1"
          title={visible ? "Hide" : "Show"}
          disabled={disabled}
        >
          {/* Icono de ojo simple */}
          <span aria-hidden>👁</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span>Strength:</span>
        <span className="font-medium capitalize">{result.strength}</span>
        <div className={`h-2 w-24 ${strengthColor} rounded`} />
      </div>

      {showRequirements && !result.isValid && (
        <ul className="space-y-1">
          {reqs.map((r) => (
            <li
              key={r.label}
              className={r.pass ? "text-green-600" : "text-red-600"}
            >
              <span className="mr-1" aria-hidden>
                {r.pass ? "✓" : "✗"}
              </span>
              <span>{r.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
