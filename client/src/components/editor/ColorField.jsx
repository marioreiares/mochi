const HEX = /^#[0-9a-fA-F]{6}$/;

// Selector de color nativo + campo hex. Solo emite colores válidos de 6 dígitos.
export default function ColorField({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-2 rounded-xl border border-ink/10 bg-white px-2 py-1.5">
        <input
          type="color"
          aria-label={`${label}: selector`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-7 cursor-pointer rounded-md border-0 bg-transparent p-0"
        />
        <input
          key={value}
          aria-label={`${label}: valor hexadecimal`}
          defaultValue={value.toUpperCase()}
          maxLength={7}
          spellCheck={false}
          onChange={(e) => HEX.test(e.target.value) && onChange(e.target.value.toLowerCase())}
          className="w-20 bg-transparent font-mono text-sm uppercase outline-none"
        />
      </div>
    </div>
  );
}
