// Grupo de opciones excluyentes (radiogroup accesible)
export default function Segmented({ label, options, value, onChange, columns }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div role="radiogroup" aria-label={label} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columns || options.length}, minmax(0, 1fr))` }}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={`rounded-xl border px-2 py-2 text-[13px] font-medium transition md:py-2.5 md:text-sm ${
              value === option.value ? "border-ink bg-ink text-white" : "border-ink/10 bg-white hover:border-ink/30"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
