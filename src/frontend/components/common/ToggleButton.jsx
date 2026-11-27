import React, { useState } from "react";

const ToggleButton = ({
  label = "Enable Option",
  onChange,
  checked: initialChecked = false,
  textareaLabel = "Description",
  placeholder = "Enter description...",
  value = "",
  onTextareaChange,
}) => {
  const [isOn, setIsOn] = useState(initialChecked);

  const handleToggle = () => {
    const newValue = !isOn;
    setIsOn(newValue);
    onChange?.(newValue);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* TOGGLE */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          onClick={handleToggle}
          className={`relative w-12 h-6 rounded-full transition-all duration-300 ${
            isOn ? "bg-[#00CED1]" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${
              isOn ? "left-[26px]" : "left-0.5"
            }`}
          />
        </button>

        <span className="text-sm font-medium text-gray-700">{label}</span>
      </div>

      {/* TEXTAREA */}
      {isOn && (
        <div className="w-full animate-in fade-in slide-in-from-top-2 duration-300">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {textareaLabel}
          </label>

          <textarea
            rows={4}
            value={value}
            onChange={(e) => onTextareaChange?.(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-xl border border-gray-300 p-3 text-sm outline-none focus:border-[#00CED1] focus:ring-2 focus:ring-[#00CED1]/20 transition-all resize-none"
          />
        </div>
      )}
    </div>
  );
};

export default ToggleButton;
