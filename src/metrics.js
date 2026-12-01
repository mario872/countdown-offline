import { ICALData, updates } from "./main.js";
import { customClassesLeftSort } from "./utils.js";

export function createMetricCard(id, title, type, valueCallback, max) {
  const metricGrid = document.getElementById("metrics-container");
  const metricCardTemplate = document.getElementById(`metric-card-template-${type}`);
  const metricCard = metricCardTemplate.content.cloneNode(true);

  metricCard.id = `metric-${id}`;
  if (max) {
    metricCard.querySelector(".metric-card").classList.add("max")
  }

  const metricCardTitle = metricCard.querySelector('.metric-card-title');
  metricCardTitle.id = `metric-title-${id}`
  metricCardTitle.textContent = title;

  const metricCardStat = metricCard.querySelector('.metric');
  metricCardStat.classList.add(type)
  metricCardStat.id = `metric-stat-${id}`
  metricGrid.appendChild(metricCard);

  updates.push(() => valueCallback(id));
  valueCallback(id);
}



export function getTotalClasses(id) {
  const metricStat = document.getElementById(`metric-stat-${id}`);
  if (ICALData !== null && metricStat !== null) {
      console.log(`Updating metric-stat-${id} with ${ICALData.length} events`)
      metricStat.textContent = ICALData.length;
    } else {
        console.log(`Could not update metric-stat-${id} because ICALData is null or metricStat is null`)
    }
}

export function getTimeLeftInThisClass(id) {
  const metricStat = document.getElementById(`metric-stat-${id}`);
  if (ICALData !== null && metricStat !== null) {
    if (Date.parse(ICALData[0][1][0][3]) < Date.now()) { // Check the student is in a class right now
      console.log(`Updating metric-stat-${id} with ${ICALData[0][1][2][3]}`)
      const secondsLeft = Math.round((Date.parse(ICALData[0][1][2][3]) -  Date.now())/1000)
      if (secondsLeft > 600) {
        metricStat.textContent = `${Math.floor(secondsLeft/60)}m`
      } else {
        metricStat.textContent = `${secondsLeft}s`
      }
    } else {
      if (metricStat.classList.contains("number")) {
        metricStat.classList.remove("number")
        metricStat.classList.add("text")
        metricStat.textContent = "N/A"
      }
    }
  } else {
    console.log(`Could not update metric-stat-${id} because ICALData is null or metricStat is null`)
  }
}

export function getTimeLeftInSchool(id) {
  const metricStat = document.getElementById(`metric-stat-${id}`);
  if (ICALData !== null && metricStat !== null) {
    let secondsLeft = 0;
    for (let eventNum = 0; eventNum < ICALData.length; eventNum++) {
      if (Date.parse(ICALData[eventNum][1][0][3]) > Date.now()) {
        secondsLeft += Math.round((Date.parse(ICALData[eventNum][1][2][3]) - Date.parse(ICALData[eventNum][1][0][3]))/1000);
      } else {
        secondsLeft += Math.round((Date.parse(ICALData[eventNum][1][2][3]) - Date.now())/1000);
      }
    }
    if (secondsLeft > 86400) {
      metricStat.textContent = `${Math.round(secondsLeft/3600*10)/10}h`;
    } else if (secondsLeft > 600) {
      metricStat.textContent = `${Math.floor(secondsLeft/60)}m`;
    } else {
      metricStat.textContent = `${secondsLeft}s`;
    }
  } else {
    console.log(`Could not update metric-stat-${id} because ICALData is null or metricStat is null`);
  }
}

function createClassesTable(id, classesData) {
  // Create table data (https://www.freecodecamp.org/news/how-to-create-and-style-tables-with-vanilla-javascript)
  const metricStat = document.getElementById(`metric-stat-${id}`);

  // Create HTML table
  const table = document.createElement("table")
  const headers = ["Class", "Classes Left", "Time Left"]
  const headerRow = document.createElement("tr");
  
  headers.forEach(text => {
    const th = document.createElement("th");
    th.textContent = text;
    headerRow.appendChild(th);
  });
  table.appendChild(headerRow);

  for (let i = 0; i < classesData.length; i++) {
    const row = document.createElement("tr");
    for (const [key, value] of Object.entries(classesData[i])) {
      const cell = document.createElement("td");
      if (key !== "classId") {
        if (key === "secondsLeft") {
          if (value > 4800) {
            cell.textContent = `${Math.round(value/3600*10)/10}h`;
          } else if (value > 600) {
            cell.textContent = `${Math.floor(value/60)}m`;
          } else {
            cell.textContent = `${value}s`;
          } 
        } else {
          cell.textContent = value;
        }
        cell.id = `metric-table-${id}-${classesData[i]["classId"]}-${key}`
        row.appendChild(cell);
      }
    }
    table.appendChild(row);
  }
  metricStat.appendChild(table);
}

export function getNumClassesLeft(id) {
  const metricStat = document.getElementById(`metric-stat-${id}`);
  if (ICALData !== null && metricStat !== null) {
    let classesData = {"classNames": []};

    // Get the number of each class left and length in seconds
    for (let eventNum = 0; eventNum < ICALData.length; eventNum++) {
      const className = ICALData[eventNum][1][5][3];
      if (!(classesData["classNames"].includes(className))) {
        classesData["classNames"].push(className);
        classesData[className] = {"classes": 0, "seconds": 0};
        classesData[className]["classes"] = 1;
      } else {
        classesData[className]["classes"] += 1;
      }

      let secondsLeft = 0;
      if (Date.parse(ICALData[eventNum][1][0][3]) > Date.now()) {
        secondsLeft += Math.round((Date.parse(ICALData[eventNum][1][2][3]) - Date.parse(ICALData[eventNum][1][0][3]))/1000);
      } else {
        secondsLeft += Math.round((Date.parse(ICALData[eventNum][1][2][3]) - Date.now())/1000);
      }
      classesData[className]["seconds"] += secondsLeft;
      
    }

    let classesTable = [];
    let i = 0
    for (const className of classesData["classNames"]) {
      classesTable.push({
        "name": className,
        "classesLeft": classesData[className]["classes"],
        "secondsLeft": classesData[className]["seconds"],
        "classId": i
      });
      i += 1;
    }

    classesTable.sort(customClassesLeftSort)

    // if (metricStat.getHTML() === "") {
    //   createClassesTable(id, classesTable)
    // } else {
    //   for (let i = 0; i < classesTable.length; i++) {
    //     for (const [key, value] of Object.entries(classesTable[i])) {
    //       const cell = document.getElementById(`metric-table-${id}-${classesTable[i]["classId"]}-${key}`)
    //       if (key !== "classId") {
    //         if (key === "secondsLeft") {
    //           if (value > 4800) {
    //             cell.textContent = `${Math.round(value/3600*10)/10}h`;
    //           } else if (value > 600) {
    //             cell.textContent = `${Math.floor(value/60)}m`;
    //           } else {
    //             cell.textContent = `${value}s`;
    //           }
    //         }
    //         else {
    //           cell.textContent = value
    //         }
    //       }
    //     }
    //   }
    // }

    metricStat.replaceChildren();
    createClassesTable(id, classesTable);


    

  }
}