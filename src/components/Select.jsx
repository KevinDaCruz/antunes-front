import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

// Liste déroulante aux couleurs du site. Le menu natif d'un <select> ne
// peut pas être stylisé (fond et police du système) : ce composant suit le
// modèle « combobox en lecture seule » des pratiques ARIA du W3C, pour
// rester utilisable au clavier et avec un lecteur d'écran.
//   - Flèches, Début, Fin : se déplacer dans les options
//   - Entrée ou Espace : ouvrir, puis choisir
//   - Échap : fermer sans changer ; Tab : choisir et quitter
//   - Taper une lettre : aller à l'option qui commence par elle
function Select({ id, value, onChange, options, placeholder = "" }) {
  const listboxId = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const typeaheadRef = useRef({ text: "", timeout: null });
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const enabledIndexes = options
    .map((option, index) => (option.disabled ? null : index))
    .filter((index) => index !== null);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = options[selectedIndex];
  const showsPlaceholder = !selectedOption || selectedOption.disabled;

  // Un clic en dehors du composant referme la liste.
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  // L'option active reste visible quand on la parcourt au clavier.
  useEffect(() => {
    if (!isOpen || activeIndex < 0) {
      return;
    }

    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView?.({ block: "nearest" });
  }, [isOpen, activeIndex]);

  useEffect(() => {
    const typeahead = typeaheadRef.current;
    return () => window.clearTimeout(typeahead.timeout);
  }, []);

  function open() {
    setActiveIndex(
      enabledIndexes.includes(selectedIndex)
        ? selectedIndex
        : (enabledIndexes[0] ?? -1),
    );
    setIsOpen(true);
  }

  function choose(index) {
    const option = options[index];

    if (!option || option.disabled) {
      return;
    }

    setIsOpen(false);
    buttonRef.current?.focus();

    if (option.value !== value) {
      onChange(option.value);
    }
  }

  function moveActive(step) {
    const position = enabledIndexes.indexOf(activeIndex);
    const next = Math.min(
      Math.max(position + step, 0),
      enabledIndexes.length - 1,
    );
    setActiveIndex(enabledIndexes[next]);
  }

  function jumpToLetter(character) {
    const typeahead = typeaheadRef.current;
    window.clearTimeout(typeahead.timeout);
    typeahead.text += character.toLowerCase();
    typeahead.timeout = window.setTimeout(() => {
      typeahead.text = "";
    }, 600);

    const match = enabledIndexes.find((index) =>
      options[index].label.toLowerCase().startsWith(typeahead.text),
    );

    if (match === undefined) {
      return;
    }

    if (isOpen) {
      setActiveIndex(match);
    } else if (options[match].value !== value) {
      onChange(options[match].value);
    }
  }

  function handleKeyDown(event) {
    const { key } = event;

    if (key.length === 1 && key !== " " && !event.metaKey && !event.ctrlKey) {
      jumpToLetter(key);
      return;
    }

    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        open();
      }
      return;
    }

    switch (key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(enabledIndexes[0]);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(enabledIndexes[enabledIndexes.length - 1]);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        setIsOpen(false);
        break;
      case "Tab":
        choose(activeIndex);
        break;
      default:
        break;
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={
          isOpen && activeIndex >= 0
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        className="field flex cursor-pointer items-center justify-between gap-3 text-left hover:bg-cream"
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={handleKeyDown}
      >
        <span
          className={`truncate ${showsPlaceholder ? "text-ink-muted" : ""}`}
        >
          {showsPlaceholder ? placeholder : selectedOption.label}
        </span>
        <ChevronDown
          className={`size-5 shrink-0 stroke-[3] transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <ul
        ref={listRef}
        id={listboxId}
        role="listbox"
        aria-labelledby={id}
        tabIndex={-1}
        hidden={!isOpen}
        className="absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-(--radius-btn) border-3 border-ink bg-white p-1.5 shadow-brutal"
      >
        {options.map((option, index) =>
          option.disabled ? null : (
            <li
              key={option.value}
              id={`${listboxId}-option-${index}`}
              data-index={index}
              role="option"
              aria-selected={option.value === value}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-[15px] font-semibold text-ink ${
                option.value === value ? "bg-yellow" : ""
              } ${index === activeIndex ? "ring-2 ring-ink ring-inset" : ""} ${
                index === activeIndex && option.value !== value
                  ? "bg-cream"
                  : ""
              }`}
              onPointerMove={() => setActiveIndex(index)}
              onClick={() => choose(index)}
            >
              {option.label}
              {option.value === value ? (
                <Check
                  className="size-4 shrink-0 stroke-[3]"
                  aria-hidden="true"
                />
              ) : null}
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

export default Select;
