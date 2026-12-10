export function FormField({ label, htmlFor, required, hint, error, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-sm font-medium text-[#0f2544]"
        >
          {label}
          {required && <span className="text-teal-600 ml-1">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}

const baseControlClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 transition-colors';

export function TextInput({ id, className = '', ...props }) {
  return (
    <input
      id={id}
      className={`${baseControlClass} ${className}`}
      {...props}
    />
  );
}

export function SelectInput({ id, options = [], className = '', ...props }) {
  return (
    <select id={id} className={`${baseControlClass} ${className}`} {...props}>
      {options.map((opt) => {
        const value = typeof opt === 'string' ? opt : opt.value;
        const label = typeof opt === 'string' ? opt : opt.label;
        return (
          <option key={value} value={value}>
            {label}
          </option>
        );
      })}
    </select>
  );
}

export function TextArea({ id, rows = 3, className = '', ...props }) {
  return (
    <textarea
      id={id}
      rows={rows}
      className={`${baseControlClass} ${className}`}
      {...props}
    />
  );
}

export function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f2544] hover:bg-[#16355f] active:bg-[#08172e] text-white text-sm font-medium px-4 py-2.5 shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function TealButton({ children, className = '', ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-sm font-medium px-4 py-2.5 shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className = '', ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#0f2544] text-sm font-medium px-4 py-2.5 transition-colors cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
