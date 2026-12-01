import ICAL from "ical.js";
import { attachDropdowns, toggleDropdown, hideDropdown, showDropdown } from "./dropdown.js";
import { createMetricCard, getTotalClasses, getTimeLeftInThisClass, getTimeLeftInSchool, getNumClassesLeft } from "./metrics.js";
import { hideElement, showElement, toggleElementVisibility, customICSSort } from "./utils.js";

export let calendarPresent = false;
export let ICALData = null
export let updates = []

const icsUploadInput = document.getElementById('ics-upload');
icsUploadInput.addEventListener('change', handleFileUpload);

const searchButton = document.getElementById('searchForm')
searchButton.addEventListener('submit', handleSearch)


function findICALData() {
  const lsICALData = JSON.parse(localStorage.getItem("ICALData"));
  if (!(lsICALData === null)) {
    ICALData = lsICALData;
    console.log(`Loaded ${ICALData.length} events from Local Storage.`)
    return true;
  }
  console.log("Could not find ICALData in Local Storage.")
  return false;
}

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!(file.name.split(".")[file.name.split(".").length-1] === "ics")) {
    alert(`You must upload a .ics file, not a ${file.name.split(".")[file.name.split(".").length-1]}`);
  } else if (file) {
    const reader = new FileReader();
    reader.onload = () => {
      const icsContent = reader.result;
      const tmpICALData = ICAL.parse(icsContent);
      ICALData = null
      for (const event of tmpICALData[2]) {
        if (event[0] === 'vevent' && event[1] !== undefined) {
          if (Date.parse(event[1][2][3]) > Date.now()) { // Remove any classes that have already finished, if a class is ongoing, keep it
            if (!(ICALData == null)) {
              ICALData.push(event);
            } else {
              ICALData = [event];
            }
          }
        }
      }
      ICALData.sort(customICSSort); // Sort the list to put events in order, just in case they aren't already
      localStorage.setItem("ICALData", JSON.stringify(ICALData)) // Save to Local Storage (works with file://)
      const successMessage = document.createElement("p")
      successMessage.textContent = `Saved ${ICALData.length} remaining classes successfully!`
      document.getElementById("uploadInstructions").appendChild(successMessage)
      console.log(`Saved ICALData to Local Storage with ${ICALData.length} events`)
    }
    reader.readAsText(file) // This kicks off the reader.onload
  }
}

function handleSearch(event) {
  event.preventDefault();
  const searchDate = document.getElementById("searchDate").value

  let eventsArray = []

  if (ICALData !== null) {
    for (const classEvent of ICALData) {
      let classStart = new Date(classEvent[1][0][3]);
      classStart = `${classStart.getFullYear()}-${String(classStart.getMonth() + 1).padStart(2, "0")}-${String(classStart.getDate()).padStart(2, "0")}`
      if (searchDate === classStart) {
        eventsArray.push(classEvent)
      }
    }
  }

  const resultsDiv = document.getElementById("searchResultsDiv")
  resultsDiv.innerHTML = ""
  let i = 0
  for (const classEvent of eventsArray) {
    const searchResultTemplate = document.getElementById("searchResultTemplate")
    const searchResult = searchResultTemplate.content.cloneNode(true)

    const resultContainer = searchResult.querySelector(".search-result") 

    const name = searchResult.querySelector(".search-result.name")
    name.textContent = classEvent[1][5][3]

    const teacher = searchResult.querySelector(".search-result.teacher")
    teacher.textContent = classEvent[1][4][3]

    const removeButton = searchResult.querySelector(".search-result.button")
    removeButton.addEventListener("click", () => {
      const index = ICALData.indexOf(classEvent)
      if (index > -1) {
        ICALData.splice(index, 1)
      }
      resultContainer.remove()
    })

    resultsDiv.appendChild(searchResult)
    i++
  }

  console.log(eventsArray)
  
}

function runUpdates() {
  function tick() {
    // Update the data itself
    if (ICALData !== null) {
      let eventsNum = ICALData.length
      while (eventsNum--) {
        if (ICALData[eventsNum][0] === 'vevent') {
          if (Date.parse(ICALData[eventsNum][1][2][3]) < Date.now()) { // Remove any classes that have already finished, if a class is ongoing, keep it
            console.log(`Removing event ${ICALData[eventsNum][1][3]} because it has already finished.`)
            ICALData.splice(eventsNum, 1);
          }
        }
      }
      localStorage.setItem("ICALData", JSON.stringify(ICALData)) // Save to Local Storage
    }

    // Run all update functions
    for (const update of updates) {
      //console.log(`Running update function: ${update.toString()}`)
      update();
    }
    
    // Recalculate remaining ms to prevent clock drift
    const delay = 1000 - new Date().getMilliseconds();
    setTimeout(tick, delay);
  }

  // Wait until the start of the next second to begin
  const initialDelay = 1000 - new Date().getMilliseconds();
  setTimeout(tick, initialDelay);
}

attachDropdowns()

if (findICALData()) {
  calendarPresent = true;
}

createMetricCard("total-classes-left", "TOTAL CLASSES LEFT", "number", getTotalClasses);
createMetricCard("time-left-in-this-class", "TIME LEFT IN THIS CLASS", "number", getTimeLeftInThisClass);
createMetricCard("time-left-in-school", "TIME LEFT IN SCHOOL", "number", getTimeLeftInSchool);
createMetricCard("num-classes-left", "CLASS BY CLASS BREAKDOWN", "table", getNumClassesLeft, true);


if (calendarPresent) {
  hideDropdown('uploadInstructionsDrowndown');
  hideDropdown('settingsDropdown');
  showElement('calendar');
} else {
  showDropdown('uploadInstructionsDrowndown');
  showDropdown('settingsDropdown');
  hideElement('calendar');
}

runUpdates();