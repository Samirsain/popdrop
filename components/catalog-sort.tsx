"use client";

/** A select inside the catalog's GET form that applies itself on change; the form's submit button covers no-script. */
export function SubmitSelect({ id, name, label, value, options }: {
  id: string;
  name: string;
  label: string;
  value: string;
  options: [value: string, label: string][];
}) {
  return (
    <div className="filter-select">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} key={value} defaultValue={value} onChange={(event) => event.currentTarget.form?.requestSubmit()}>
        {options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}
      </select>
    </div>
  );
}
