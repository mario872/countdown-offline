export function hideElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.style.display = 'none';
  }
}

export function showElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.style.display = 'block';
  }
}

export function toggleElementVisibility(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    if (element.style.display === 'block') {
      element.style.display = "none"
    } else {
      element.style.display = "block"
    }
  }
}

export function customICSSort(x, y) {
  if (Date.parse(x[1][2][3]) < Date.parse(y[1][2][3])) {
    return -1;
  } else if (Date.parse(x[1][2][3]) > Date.parse(y[1][2][3])) {
    return 1;
  } else {
    return 0;
  }
}

export function customClassesLeftSort(x, y) {
  if (x["classesLeft"] > y["classesLeft"]) {
    return -1;
  } else if (x["classesLeft"] < y["classesLeft"]) {
    return 1;
  } else {
    return 0;
  }
}