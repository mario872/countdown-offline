import { hideElement, showElement, toggleElementVisibility } from "./utils.js";

export function attachDropdowns() {
  const elements = document.getElementsByClassName("dropdown-descriptor");
  for (const element of elements) {
    console.log(element)
    element.addEventListener("click", function() {toggleDropdown(element.parentNode.id)});
  }

}

export function toggleDropdown(id) {
  console.log(`Toggled dropdown for ${id}`);
  for (const element of document.getElementById(id).getElementsByClassName("dropdown-content")) {
    toggleElementVisibility(element.id);
  }
  for (const element of document.getElementById(id).getElementsByClassName("dropdown-descriptor")) {
    if (element.nodeName === "P") {
      if (element.textContent.includes("▶")) {
        element.textContent = element.textContent.replace("▶", "▼")
      } else if  (element.textContent.includes("▼")) {
        element.textContent = element.textContent.replace("▼", "▶")
      }
    }
  }
}

export function hideDropdown(id) {
  console.log(`Hid dropdown for ${id}`);
  for (const element of document.getElementById(id).getElementsByClassName("dropdown-content")) {
    hideElement(element.id);
  }
  for (const element of document.getElementById(id).getElementsByClassName("dropdown-descriptor")) {
    if (element.nodeName === "P") {
      if (element.textContent.includes("▼")) {
        element.textContent = element.textContent.replace("▼", "▶")
      }
    }
  }
}

export function showDropdown(id) {
  console.log(`Showed dropdown for ${id}`);
  for (const element of document.getElementById(id).getElementsByClassName("dropdown-content")) {
    showElement(element.id);
  }
  for (const element of document.getElementById(id).getElementsByClassName("dropdown-descriptor")) {
    if (element.nodeName === "P") {
      if (element.textContent.includes("▼")) {
        element.textContent = element.textContent.replace("▼", "▶")
      }
    }
  }
}