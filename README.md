# countdown-offline
This website allows you to view various statistics about how long is left until the end of the school year, although it will work with any calendar that has events of the same name.

## How to Use
If you want to upload your school timetable from Sentral:
1. Go to your Sentral portal
2. Open your full timetable
3. Click "Export as ICS"

- This website should theoretically work with any calendar .ics file that you give it, although that has not been tested.
- All of your data is stored locally in your computer's browser in "local storage".
- You can download the website for offline use simply by pressing `ctrl+s` or `cmd+s` in most browsers. If you do, it will work offline, but you will not receive updates I make to the website until you redownload it. Additionally, you should choose where you put the `html` file *before* you upload your .ics file, because if you move the `html` file, then you will have to reupload it.

## Architecture & Development
This website is designed to be able to be downloaded as one `html` file without any dependencies or external files. There is no backend and all data is stored in the browser. The only dependency ([ical.js](https://github.com/kewisch/ical.js)) is bundled into the single `html` page.

This bundling does make development harder, so I'd recommend downloading Node and cloning this repository if you'd like to add extra widgets, statistics, or features.

For development, first install ical.js by running `npm i`, then run `npm run dev` for local development.
\
For the final, single `html` file, run `npm run build`. You will find the file in the `dist/` directory.