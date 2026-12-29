"use client";

import Image from "next/image";
import React, { ChangeEvent, useState, useRef, useEffect } from "react";
import DownArrowIcon from "@/assets/DownArrorwIcon.svg";
import { DropdownOption } from "@/constants/types";

interface DropdownProps {
  options: DropdownOption[];
  onSelect: (options: DropdownOption[] | DropdownOption) => void;
  placeholder?: string;
  showImage?: boolean;
  isMulti?: boolean;
  label?: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  options,
  onSelect,
  placeholder = "Select options",
  showImage = false,
  isMulti = false, // Default to single select
  label,
}) => {
  const [selectedOptions, setSelectedOptions] = useState<DropdownOption[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleSelect = (option: DropdownOption) => {
    if (isMulti) {
      // Multi-select logic
      const isAlreadySelected = selectedOptions.find(
        (o) => o.value === option.value
      );

      let updatedSelection;

      if (isAlreadySelected) {
        // If option is already selected, remove it
        updatedSelection = selectedOptions.filter(
          (o) => o.value !== option.value
        );
      } else {
        // Otherwise, add it to the selection
        updatedSelection = [...selectedOptions, option];
      }

      setSelectedOptions(updatedSelection);
      onSelect(updatedSelection);
    } else {
      setSelectedOptions([option]);
      setIsOpen(false);
      onSelect(option);
    }
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative w-full flex flex-col gap-[6px]" ref={dropdownRef}>
      <label
        htmlFor="country"
        className={`font-medium text-base text-neutralBlack-100`}
      >
        {label}
      </label>
      <button
        onClick={toggleDropdown}
        type="button"
        className="flex items-center justify-between w-full bg-white rounded-md p-3 border border-solid border-border-light-white shadow-sm focus:outline-none"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center space-x-2">
          {selectedOptions.length > 0 ? (
            <div className="flex flex-wrap">
              {selectedOptions.map((option, index) => (
                <div key={index} className="flex items-center space-x-2 mr-2">
                  {showImage && option.image && (
                    <Image
                      src={option.image}
                      alt={option.label}
                      width={20}
                      height={20}
                      className="rounded-full object-cover"
                    />
                  )}
                  <span>{option.label}</span>
                </div>
              ))}
            </div>
          ) : (
            <span className="text-gray-500">{placeholder}</span>
          )}
        </div>
        <DownArrowIcon
          className={`w-5 h-5 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-5 mt-2 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto z-10">
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search..."
            className="w-full p-3 border-b border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <ul className="mt-2" role="listbox">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <li
                  key={`${option.value}-${index}`}
                  role="option"
                  aria-selected={selectedOptions.some(
                    (o) => o.value === option.value
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      handleSelect(option);
                      toggleDropdown();
                    }}
                    className="flex items-center w-full text-left p-3 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                  >
                    {showImage && option.image && (
                      <Image
                        src={option.image}
                        alt={option.label}
                        width={25}
                        height={25}
                        className="rounded-full object-cover"
                      />
                    )}
                    <span className="ml-2">{option.label}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="w-full text-center p-3 text-gray-500">
                No results found
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Dropdown;
