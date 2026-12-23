export const launch = chromium => chromium.launch({
  executablePath: process.env.BROWSER_EXECUTABLE || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : undefined),
  headless: true
})
