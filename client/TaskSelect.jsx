import React, { useEffect, useRef, useState } from "react";

export default function TaskSelect({ id, label, value, options, onChange, disabled, error }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const trigger = useRef(null);
  const selected = options.findIndex((option) => option.value === value);

  useEffect(() => {
    function close(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  function choose(index) {
    onChange(options[index].value);
    setOpen(false);
    trigger.current?.focus();
  }

  function keyDown(event) {
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      setOpen(true);
      if (event.key === "Home") setActive(0);
      else if (event.key === "End") setActive(options.length - 1);
      else if (!open) setActive(selected);
      else setActive((index) => (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Tab") {
      setOpen(false);
    } else if (open && ["Enter", " "].includes(event.key)) {
      event.preventDefault();
      choose(active);
    } else if (event.key.length === 1 && event.key !== " ") {
      const index = options.findIndex((option) => option.label.toLowerCase().startsWith(event.key.toLowerCase()));
      if (index >= 0) { event.preventDefault(); setActive(index); setOpen(true); }
    }
  }

  return (
    <div className="select-field" ref={root} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <label id={`${id}-label`} htmlFor={id}>{label}</label>
      <button
        id={id} ref={trigger} type="button" role="combobox"
        className={`select-trigger ${open ? "is-open" : ""}`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-expanded={open} aria-controls={`${id}-options`} aria-haspopup="listbox"
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
        disabled={disabled} onKeyDown={keyDown}
        onClick={() => { setActive(selected); setOpen(!open); }}
      >
        <span id={`${id}-value`}>{options[selected]?.label}</span>
        <svg className="select-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
      {open && (
        <ul id={`${id}-options`} role="listbox" aria-labelledby={`${id}-label`} className="select-options">
          {options.map((option, index) => (
            <li id={`${id}-option-${index}`} role="option" aria-selected={value === option.value}
              className={active === index ? "is-active" : ""} key={option.value}
              onPointerMove={() => setActive(index)} onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}>
              {option.label}<span aria-hidden="true">{value === option.value ? "✓" : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
